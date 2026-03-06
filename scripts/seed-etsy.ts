/**
 * Full Pipeline: Clear DB → Crawl Etsy /c/clothing → Seed → DeepSeek SEO (English)
 * Run with: npx tsx scripts/seed-etsy.ts
 *
 * KEY FIX: Image-title mismatch resolved by finding the exact card boundary.
 * Each Etsy product card is a single markdown link: [img+title+price](listing_url)
 * We find the nearest opening `[` before each `](listing_url)` to scope correctly.
 */

import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import FirecrawlApp from '@mendable/firecrawl-js'
import OpenAI from 'openai'

// ─── Types ──────────────────────────────────────────────────

interface ParsedListing {
    listingId: string
    title: string
    price: number
    originalPrice: number
    discount: string
    reviews: number
    url: string
    imageUrl: string
    shopName: string
    starSeller: boolean
}

// ─── Setup ──────────────────────────────────────────────────

function getFirecrawl() {
    const apiKey = process.env.FIRECRAWL_API_KEY
    if (!apiKey) { console.error('❌ FIRECRAWL_API_KEY not set'); process.exit(1) }
    const app = new FirecrawlApp({ apiKey })
    return (app as any).v1 || app
}

function getDeepSeek() {
    const apiKey = process.env.DEEPSEEK_API_KEY
    if (!apiKey) { console.error('❌ DEEPSEEK_API_KEY not set'); process.exit(1) }
    return new OpenAI({ apiKey, baseURL: 'https://api.deepseek.com' })
}

// ─── Parse Etsy Category Page (FIXED image-title matching) ──

function parseClothingPage(markdown: string): ParsedListing[] {
    const listings: ParsedListing[] = []
    const seen = new Set<string>()

    // Find each listing URL: ](https://www.etsy.com/listing/ID/slug...)
    const urlPattern = /\]\((https:\/\/www\.etsy\.com\/listing\/(\d+)\/[^)]*)\s*(?:"([^"]*)")?\)/g
    let match

    while ((match = urlPattern.exec(markdown)) !== null) {
        const listingId = match[2]
        if (seen.has(listingId)) continue
        seen.add(listingId)

        const url = match[1].split('?')[0]
        const tooltipTitle = match[3] || ''

        // ═════════════════════════════════════════════════════════
        // KEY FIX: Find the exact start of THIS product card.
        //
        // Each product card is a markdown link: [...content...](url)
        // We need to find the matching opening `[` for our closing `](url)`.
        // We search backwards, counting brackets to handle nested [![]()]
        // ═════════════════════════════════════════════════════════

        const closingBracketPos = match.index // Position of `]` before `(`
        let bracketDepth = 1 // We start at the `]` so depth = 1
        let cardStart = closingBracketPos - 1

        // Walk backwards to find the matching `[`
        while (cardStart >= 0 && bracketDepth > 0) {
            const ch = markdown[cardStart]
            if (ch === ']') bracketDepth++
            if (ch === '[') bracketDepth--
            if (bracketDepth > 0) cardStart--
        }

        if (bracketDepth !== 0 || cardStart < 0) continue

        // Extract the card content between [ and ]
        const cardContent = markdown.substring(cardStart + 1, closingBracketPos)

        // ─── Extract title from **bold** ───
        let title = ''
        const boldMatch = cardContent.match(/\*\*([^*]{5,})\*\*/)
        if (boldMatch) {
            title = boldMatch[1]
                .replace(/\\#/g, '#')
                .replace(/\\"/g, '"')
                .replace(/&amp;/g, '&')
                .replace(/&quot;/g, '"')
                .replace(/&#39;/g, "'")
                .replace(/\\\|/g, '|')
                .trim()
        }
        // Fallback to tooltip
        if (!title && tooltipTitle) {
            title = tooltipTitle
                .replace(/\\"/g, '"')
                .replace(/&amp;/g, '&')
                .replace(/&#39;/g, "'")
                .trim()
        }
        if (title.length < 5) continue

        // Skip navigation/non-product items
        if (/UPS Express|Customization|Gift Card|Upgrade/i.test(title)) continue

        // ─── Extract image URL (ONLY from this card's content) ───
        let imageUrl = ''
        const imgMatch = cardContent.match(/!\[[^\]]*\]\((https:\/\/i\.etsystatic\.com\/[^)]+)\)/)
        if (imgMatch) {
            imageUrl = imgMatch[1].replace(/il_\d+x\d+/, 'il_794xN')
        }

        // ─── Extract price (ONLY from this card's content) ───
        let price = 0
        let originalPrice = 0
        let discount = ''

        const salePriceMatch = cardContent.match(/Sale Price \$([\d,]+\.?\d{0,2})/)
        const origPriceMatch = cardContent.match(/Original Price \$([\d,]+\.?\d{0,2})/)
        const discountMatch = cardContent.match(/\((\d+)% off\)/)

        if (salePriceMatch) {
            price = parseFloat(salePriceMatch[1].replace(',', ''))
            if (origPriceMatch) originalPrice = parseFloat(origPriceMatch[1].replace(',', ''))
            if (discountMatch) discount = `${discountMatch[1]}% off`
        } else {
            // Regular price: find the last $XX.XX in the card
            const priceMatches = [...cardContent.matchAll(/\$([\d,]+\.?\d{0,2})/g)]
            if (priceMatches.length > 0) {
                price = parseFloat(priceMatches[priceMatches.length - 1][1].replace(',', ''))
            }
        }

        // ─── Extract reviews (ONLY from this card) ───
        let reviews = 0
        const reviewMatch = cardContent.match(/\((\d[\d,]*)\)\\\\/)
        if (reviewMatch) reviews = parseInt(reviewMatch[1].replace(/,/g, ''))

        // ─── Extract shop name ───
        let shopName = ''
        const shopMatch = cardContent.match(/From shop (\w+)/)
        if (shopMatch) shopName = shopMatch[1]

        const starSeller = cardContent.includes('Star Seller')

        listings.push({
            listingId,
            title: title.substring(0, 200),
            price,
            originalPrice,
            discount,
            reviews,
            url,
            imageUrl,
            shopName,
            starSeller,
        })
    }

    return listings
}

// ─── Upload image to Payload ───────────────────────────────

async function uploadImage(payload: any, imageUrl: string, altText: string): Promise<string | null> {
    try {
        const response = await fetch(imageUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
                'Referer': 'https://www.etsy.com/',
                'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
            },
        })
        if (!response.ok) return null

        const buffer = Buffer.from(await response.arrayBuffer())
        if (buffer.length < 1000) return null

        const contentType = response.headers.get('content-type') || 'image/jpeg'
        const ext = contentType.includes('png') ? '.png' : contentType.includes('webp') ? '.webp' : '.jpg'

        const media = await payload.create({
            collection: 'media',
            data: { alt: altText },
            file: {
                data: buffer,
                mimetype: contentType,
                name: `clothing-${altText.substring(0, 40)}${ext}`,
                size: buffer.length,
            },
        })

        return media.id as string
    } catch {
        return null
    }
}

// ─── DeepSeek SEO (ENGLISH) ────────────────────────────────

async function generateSEO(deepseek: OpenAI, listing: ParsedListing) {
    const model = process.env.DEEPSEEK_MODEL || 'deepseek-chat'
    const completion = await deepseek.chat.completions.create({
        model,
        messages: [
            {
                role: 'system',
                content: `You are a top SEO expert for HotTrendshirt, a fashion e-commerce website selling trending clothing from Etsy.
Goal: Optimize product content to rank high on Google search.
Target audience: Fashion-forward shoppers aged 18-35 who love trendy, unique, handmade clothing.
Always return valid JSON without markdown.`,
            },
            {
                role: 'user',
                content: `Trending fashion product from Etsy:
**Original Title:** ${listing.title}
**Price:** $${listing.price || 'N/A'}${listing.discount ? ` (${listing.discount})` : ''}${listing.originalPrice ? ` (was $${listing.originalPrice})` : ''}
**Shop:** ${listing.shopName || 'Etsy Shop'}${listing.starSeller ? ' ⭐ Star Seller' : ''}
**Reviews:** ${listing.reviews || 'N/A'}
**Category:** Clothing

Generate SEO-optimized content in ENGLISH, return as JSON:
{
  "seoTitle": "SEO title (50-60 chars, main keyword first, click-worthy)",
  "seoDescription": "Meta description (150-160 chars, clear CTA, contains keyword)",
  "seoKeywords": ["up to 10 relevant keywords"],
  "productTitle": "Attractive, concise product title",
  "productDescription": "Product description 150-250 words: describe design, materials, what style it fits, how to style it, why to buy. Write naturally."
}`,
            },
        ],
        temperature: 0.7,
        max_tokens: 1500,
        response_format: { type: 'json_object' },
    })

    const content = completion.choices[0]?.message?.content
    if (!content) throw new Error('No content from DeepSeek')
    return JSON.parse(content)
}

// ─── Main ───────────────────────────────────────────────────

async function main() {
    console.log('\n🔄 HotTrendshirt — Full Pipeline: /c/clothing (English)')
    console.log('═'.repeat(60))

    const firecrawl = getFirecrawl()
    const deepseek = getDeepSeek()

    console.log('\n🔧 Initializing Payload CMS...')
    const payload = await getPayload({ config })
    console.log('✅ Connected\n')

    // ── STEP 0: Clear ─────────────────────────────────────

    console.log('🗑️  STEP 0: Clearing all data...')
    const products = await payload.find({ collection: 'products', limit: 200 })
    for (const p of products.docs) await payload.delete({ collection: 'products', id: p.id as string })
    const media = await payload.find({ collection: 'media', limit: 500 })
    for (const m of media.docs) await payload.delete({ collection: 'media', id: m.id as string })
    console.log(`   ✅ Deleted ${products.docs.length} products, ${media.docs.length} media\n`)

    // ── STEP 1: Crawl category page ──────────────────────

    console.log('📄 STEP 1: Crawling etsy.com/c/clothing...')
    const start = Date.now()
    const result = await firecrawl.scrapeUrl('https://www.etsy.com/c/clothing', {
        formats: ['markdown'],
        waitFor: 5000,
    })

    if (!result.success || !result.markdown) {
        console.error('❌ Failed to crawl'); process.exit(1)
    }

    const allListings = parseClothingPage(result.markdown)
    console.log(`   ✅ ${allListings.length} unique listings parsed (${((Date.now() - start) / 1000).toFixed(1)}s)\n`)

    // Take top 10
    const top10 = allListings.slice(0, 10)

    console.log('   Top 10:')
    top10.forEach((l, i) => {
        const priceStr = l.discount ? `$${l.price} (was $${l.originalPrice}, ${l.discount})` : `$${l.price}`
        console.log(`   ${String(i + 1).padStart(2)}. [${l.listingId}] "${l.title.substring(0, 50)}"`)
        console.log(`      ${priceStr} — ${l.shopName || '?'}${l.starSeller ? ' ⭐' : ''} — img: ${l.imageUrl ? '✅' : '❌'}`)
    })

    if (top10.length === 0) {
        console.error('\n❌ No listings. Exiting.'); process.exit(1)
    }

    // ── STEP 2: Create products ───────────────────────────

    console.log(`\n💾 STEP 2: Creating ${top10.length} products...\n`)
    const productIds: string[] = []
    const validListings: ParsedListing[] = []

    for (let i = 0; i < top10.length; i++) {
        const listing = top10[i]
        console.log(`   [${i + 1}/${top10.length}] ${listing.title.substring(0, 55)}`)

        let mediaId: string | null = null
        if (listing.imageUrl) {
            mediaId = await uploadImage(payload, listing.imageUrl, listing.listingId)
            if (mediaId) console.log(`      📸 Image uploaded`)
            else console.log(`      ⚠️  Image failed`)
            await new Promise(r => setTimeout(r, 300))
        }

        try {
            const trendScore = Math.max(100 - i * 5, 50)
            // Convert dollar price to cents (e.g., $290 → 29000)
            const priceInCents = listing.price ? Math.round(listing.price * 100) : 0
            const product = await payload.create({
                collection: 'products',
                data: {
                    title: listing.title,
                    etsyListingId: listing.listingId,
                    etsyUrl: listing.url,
                    etsyOriginalDescription: '',
                    etsyTags: [],
                    trendScore,
                    syncedAt: new Date().toISOString(),
                    seoStatus: 'pending',
                    _status: 'published',
                    // Ecommerce fields
                    priceInUSDEnabled: true,
                    priceInUSD: priceInCents,
                    inventory: 100,
                    ...(mediaId ? { gallery: [{ image: mediaId }] } : {}),
                } as any,
            })
            productIds.push(product.id as string)
            validListings.push(listing)
            console.log(`      ✅ Created (trend: ${trendScore}, $${listing.price} → ${priceInCents}¢, inventory: 100)`)
        } catch (error: any) {
            console.log(`      ❌ ${error.message?.substring(0, 80)}`)
        }
    }

    // ── STEP 3: DeepSeek SEO (English) ────────────────────

    console.log(`\n🤖 STEP 3: DeepSeek SEO (English) for ${productIds.length} products...\n`)
    let ok = 0, fail = 0

    for (let i = 0; i < productIds.length; i++) {
        const listing = validListings[i]
        console.log(`   [${i + 1}/${productIds.length}] ${listing.title.substring(0, 50)}`)

        try {
            const s = Date.now()
            const seo = await generateSEO(deepseek, listing)
            const dur = ((Date.now() - s) / 1000).toFixed(1)

            await payload.update({
                collection: 'products',
                id: productIds[i],
                data: {
                    title: seo.productTitle || listing.title,
                    meta: { title: seo.seoTitle, description: seo.seoDescription },
                    seoKeywords: seo.seoKeywords || [],
                    seoStatus: 'optimized',
                    aiGeneratedDescription: seo.productDescription,
                } as any,
            })

            console.log(`      ✅ (${dur}s) "${seo.productTitle?.substring(0, 55)}"`)
            console.log(`         🏷️  ${seo.seoKeywords?.slice(0, 4).join(', ')}`)
            ok++
            await new Promise(r => setTimeout(r, 1500))
        } catch (error: any) {
            console.log(`      ❌ ${error.message?.substring(0, 80)}`)
            try { await payload.update({ collection: 'products', id: productIds[i], data: { seoStatus: 'failed' } as any }) } catch { }
            fail++
        }
    }

    // ── Summary ───────────────────────────────────────────

    console.log('\n' + '═'.repeat(60))
    console.log('📊 PIPELINE COMPLETE')
    console.log('═'.repeat(60))
    console.log(`   🗑️  Cleared:  ${products.docs.length} old products`)
    console.log(`   📄 Crawled:  ${allListings.length} listings from /c/clothing`)
    console.log(`   💾 Created:  ${productIds.length} products with images`)
    console.log(`   🤖 SEO:      ${ok} optimized (English), ${fail} failed`)
    console.log('═'.repeat(60))

    process.exit(0)
}

main().catch((e) => { console.error('Fatal:', e); process.exit(1) })
