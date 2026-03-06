/**
 * Etsy Trend Sync Service
 * Syncs trending t-shirt listings from Etsy into Payload CMS
 * using Crawlee + Playwright headless browser crawling.
 */

import { getPayload } from 'payload'
import config from '@payload-config'
import { EtsyCrawler } from './client'
import { transformCrawledListings, type TransformedProduct } from './transform'

const MAX_RETRIES = 3
const RETRY_DELAY_MS = 2000

/**
 * Download an image from URL and upload to Payload Media collection
 */
async function downloadAndUploadImage(
    imageUrl: string,
    filename: string,
): Promise<string | null> {
    try {
        const response = await fetch(imageUrl, {
            headers: {
                'User-Agent':
                    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
                Referer: 'https://www.etsy.com/',
            },
        })
        if (!response.ok) return null

        const buffer = Buffer.from(await response.arrayBuffer())
        const payload = await getPayload({ config })

        const media = await payload.create({
            collection: 'media',
            data: {
                alt: filename,
            },
            file: {
                data: buffer,
                mimetype: response.headers.get('content-type') || 'image/jpeg',
                name: `${filename}.jpg`,
                size: buffer.length,
            },
        })

        return media.id as string
    } catch (error) {
        console.error(`Failed to upload image ${imageUrl}:`, error)
        return null
    }
}

/**
 * Upsert a single product into Payload CMS
 */
async function upsertProduct(product: TransformedProduct): Promise<void> {
    const payload = await getPayload({ config })

    // Check if product already exists by Etsy listing ID
    const existing = await payload.find({
        collection: 'products',
        where: {
            etsyListingId: {
                equals: product.etsyListingId,
            },
        } as any,
        limit: 1,
    })

    // Download images (max 5)
    const mediaIds: string[] = []
    for (const [index, imageUrl] of product.imageUrls.slice(0, 5).entries()) {
        const mediaId = await downloadAndUploadImage(
            imageUrl,
            `etsy-${product.etsyListingId}-${index}`,
        )
        if (mediaId) mediaIds.push(mediaId)
    }

    const gallery = mediaIds.map((mediaId) => ({
        image: mediaId,
    }))

    const productData: Record<string, any> = {
        title: product.title,
        etsyListingId: product.etsyListingId,
        etsyUrl: product.etsyUrl,
        etsyOriginalDescription: product.etsyOriginalDescription,
        etsyTags: product.etsyTags,
        trendScore: product.trendScore,
        syncedAt: product.syncedAt,
        seoStatus: 'pending',
        _status: 'draft',
    }

    // Only set gallery if we have images
    if (gallery.length > 0) {
        productData.gallery = gallery
    }

    // Set price
    productData.priceInUSD = product.priceUSD

    if (existing.docs.length > 0) {
        // Update existing product – refresh trend score & sync time
        await payload.update({
            collection: 'products',
            id: existing.docs[0].id,
            data: {
                trendScore: product.trendScore,
                syncedAt: product.syncedAt,
                ...(gallery.length > 0 ? { gallery } : {}),
            } as any,
        })
        console.log(`🔄 Updated product: ${product.title}`)
    } else {
        // Create new product
        await payload.create({
            collection: 'products',
            data: productData as any,
        })
        console.log(`✨ Created new product: ${product.title}`)
    }
}

/**
 * Retry a function with exponential backoff
 */
async function withRetry<T>(fn: () => Promise<T>, retries = MAX_RETRIES): Promise<T> {
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await fn()
        } catch (error) {
            if (attempt === retries) throw error
            console.warn(
                `Attempt ${attempt} failed, retrying in ${RETRY_DELAY_MS * attempt}ms...`,
            )
            await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt))
        }
    }
    throw new Error('Should not reach here')
}

/**
 * Main sync function – crawls trending listings from Etsy and upserts into Payload
 */
export async function syncEtsyTrends(): Promise<{
    synced: number
    errors: number
    total: number
}> {
    console.log('🔄 Starting Etsy trend sync via Firecrawl...')
    const startTime = Date.now()

    let synced = 0
    let errors = 0

    try {
        // Initialize crawler (uses Firecrawl API)
        const crawler = new EtsyCrawler({
            maxPages: 2,
        })

        // Crawl trending t-shirts
        const crawledListings = await withRetry(() => crawler.crawlTrendingTshirts())

        console.log(`📦 Crawled ${crawledListings.length} listings from Etsy`)

        // Transform crawled data
        const products = transformCrawledListings(crawledListings)

        console.log(`🎯 ${products.length} products ready for import`)

        // Optionally enrich top products with detail page data
        const topProducts = products.slice(0, 30) // Top 30 by trend score

        for (const product of topProducts) {
            try {
                // Enrich with detail page only if missing description
                if (!product.etsyOriginalDescription && product.imageUrls.length <= 1) {
                    console.log(`🔍 Enriching: ${product.title.substring(0, 50)}...`)
                    const detail = await crawler.crawlListingDetail(product.etsyUrl)
                    if (detail) {
                        if (detail.description) product.etsyOriginalDescription = detail.description
                        if (detail.tags && detail.tags.length > 0) product.etsyTags = detail.tags
                        if (detail.imageUrls && detail.imageUrls.length > 0)
                            product.imageUrls = detail.imageUrls
                        if (detail.favorites) product.trendScore += detail.favorites
                    }
                    // Longer delay between detail page crawls
                    await new Promise((resolve) => setTimeout(resolve, 3000 + Math.random() * 2000))
                }

                await upsertProduct(product)
                synced++
            } catch (error) {
                console.error(`Failed to sync product ${product.etsyListingId}:`, error)
                errors++
            }
        }
    } catch (error) {
        console.error('Fatal error during Etsy sync:', error)
        throw error
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(1)
    console.log(
        `✅ Etsy sync complete: ${synced} synced, ${errors} errors in ${duration}s`,
    )

    return { synced, errors, total: synced + errors }
}
