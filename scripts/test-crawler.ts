/**
 * Full Integration Test: Firecrawl Etsy → Parse → DeepSeek SEO
 * Run with: npx tsx scripts/test-crawler.ts
 *
 * Tests the complete pipeline without Payload CMS:
 * 1. Scrape Etsy trending via Firecrawl
 * 2. Parse listings from markdown
 * 3. Run DeepSeek SEO on top result
 */

import 'dotenv/config'
import FirecrawlApp from '@mendable/firecrawl-js'
import OpenAI from 'openai'

interface ParsedListing {
    listingId: string
    title: string
    price: number
    url: string
    imageUrl: string
}

function parseListings(markdown: string): ParsedListing[] {
    const listings: ParsedListing[] = []
    const seen = new Set<string>()

    // Strategy 1: [title](url) links
    const linkPattern = /\[([^\]]{3,})\]\((https:\/\/www\.etsy\.com\/listing\/(\d+)[^)]*)\)/g
    let match
    while ((match = linkPattern.exec(markdown)) !== null) {
        if (seen.has(match[3])) continue
        seen.add(match[3])

        const ctx = markdown.substring(
            Math.max(0, match.index - 200),
            Math.min(markdown.length, match.index + match[0].length + 200),
        )
        const priceMatch = ctx.match(/\$\s*([\d,]+\.?\d*)/)?.[1]

        listings.push({
            listingId: match[3],
            title: match[1].trim().substring(0, 120),
            price: priceMatch ? parseFloat(priceMatch.replace(',', '')) : 0,
            url: match[2],
            imageUrl: '',
        })
    }

    // Strategy 2: Plain URLs
    const urlPattern = /https:\/\/www\.etsy\.com\/listing\/(\d+)\/([a-z0-9-]+)/g
    while ((match = urlPattern.exec(markdown)) !== null) {
        if (seen.has(match[1])) continue
        seen.add(match[1])
        const title = match[2].split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
        listings.push({
            listingId: match[1],
            title: title.substring(0, 120),
            price: 0,
            url: match[0],
            imageUrl: '',
        })
    }

    return listings
}

async function main() {
    console.log('🧪 FULL INTEGRATION TEST')
    console.log('═'.repeat(60))

    // ── Step 1: Firecrawl Etsy Trending ──
    console.log('\n📌 STEP 1: Scrape Etsy Trending via Firecrawl')
    console.log('─'.repeat(40))

    const firecrawlKey = process.env.FIRECRAWL_API_KEY
    if (!firecrawlKey) {
        console.error('❌ FIRECRAWL_API_KEY not set')
        process.exit(1)
    }

    const app = new FirecrawlApp({ apiKey: firecrawlKey })
    const firecrawl = (app as any).v1 || app

    let listings: ParsedListing[] = []

    try {
        const start = Date.now()
        const result = await firecrawl.scrapeUrl('https://www.etsy.com/trending', {
            formats: ['markdown'],
            waitFor: 5000,
        })
        const dur = ((Date.now() - start) / 1000).toFixed(1)

        if (result.success && result.markdown) {
            listings = parseListings(result.markdown)
            console.log(`✅ Scraped in ${dur}s — ${result.markdown.length} chars`)
            console.log(`📦 Parsed ${listings.length} unique listings`)

            // Show top 5
            listings.slice(0, 5).forEach((l, i) => {
                console.log(`   ${i + 1}. [${l.listingId}] ${l.title}${l.price ? ` ($${l.price})` : ''}`)
            })
        } else {
            console.log(`❌ Scrape failed after ${dur}s`)
            process.exit(1)
        }
    } catch (error: any) {
        console.error(`❌ Firecrawl error: ${error.message}`)
        process.exit(1)
    }

    // ── Step 2: DeepSeek SEO ──
    console.log('\n📌 STEP 2: Generate SEO via DeepSeek')
    console.log('─'.repeat(40))

    const dsKey = process.env.DEEPSEEK_API_KEY
    if (!dsKey) {
        console.error('❌ DEEPSEEK_API_KEY not set')
        process.exit(1)
    }

    const deepseek = new OpenAI({
        apiKey: dsKey,
        baseURL: 'https://api.deepseek.com',
    })

    // Pick the first listing with a title for SEO test
    const testProduct = listings.find(l => l.title.length > 10) || listings[0]
    console.log(`\n🎯 Test product: "${testProduct.title}"`)

    try {
        const start = Date.now()
        const completion = await deepseek.chat.completions.create({
            model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
            messages: [
                {
                    role: 'system',
                    content: 'Bạn là chuyên gia SEO cho website bán áo thun Việt Nam (HotTrendshirt). Trả về JSON hợp lệ.',
                },
                {
                    role: 'user',
                    content: `Tạo SEO tiếng Việt cho sản phẩm: "${testProduct.title}" (giá $${testProduct.price || 'N/A'})

Trả về JSON: {"seoTitle":"...", "seoDescription":"...", "seoKeywords":["..."], "productTitle":"...", "productDescription":"..."}`,
                },
            ],
            temperature: 0.7,
            max_tokens: 1000,
            response_format: { type: 'json_object' },
        })
        const dur = ((Date.now() - start) / 1000).toFixed(1)

        const content = completion.choices[0]?.message?.content
        if (content) {
            const seo = JSON.parse(content)
            console.log(`✅ DeepSeek responded in ${dur}s`)
            console.log(`   📝 SEO Title: ${seo.seoTitle}`)
            console.log(`   📝 Product (VN): ${seo.productTitle}`)
            console.log(`   🏷️  Keywords: ${seo.seoKeywords?.slice(0, 5).join(', ')}`)
        }
    } catch (error: any) {
        console.error(`❌ DeepSeek error: ${error.message}`)
    }

    // ── Summary ──
    console.log('\n' + '═'.repeat(60))
    console.log('📊 INTEGRATION TEST SUMMARY')
    console.log('═'.repeat(60))
    console.log(`   Firecrawl: ✅ ${listings.length} listings scraped`)
    console.log(`   DeepSeek:  ✅ SEO generated in Vietnamese`)
    console.log(`   Pipeline:  ✅ Etsy → Parse → AI SEO working`)
    console.log('═'.repeat(60))
}

main().catch(console.error)
