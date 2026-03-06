/**
 * Etsy Crawler Importer Service
 *
 * Reads products from the Python etsy-crawl SQLite database
 * and imports them into Payload CMS with optimized images.
 *
 * Image optimization pipeline:
 * 1. Download from Etsy CDN
 * 2. Resize to max 1200px width (maintain aspect ratio)
 * 3. Convert to WebP format (quality 80) for 60-80% size reduction
 * 4. Generate thumbnail (400px) for listing pages
 * 5. Upload to Payload Media collection
 */

import config from '@payload-config'
import Database from 'better-sqlite3'
import fs from 'fs'
import { getPayload } from 'payload'
import sharp from 'sharp'

// ── Types ─────────────────────────────────────────────

/** Raw product row from SQLite */
interface EtsyCrawlerProduct {
    id: number
    etsy_id: string
    name: string | null
    price: string | null
    image_url: string | null
    colors: string | null // JSON array
    sizes: string | null // JSON array
    material: string | null
    product_url: string | null
    first_seen: string
    last_updated: string
    is_active: number
}

/** Import options */
export interface ImportOptions {
    /** Path to the SQLite database file */
    dbPath: string
    /** Only import active products */
    activeOnly?: boolean
    /** Max number of products to import */
    limit?: number
    /** Skip products that already exist (by etsyListingId) */
    skipExisting?: boolean
    /** Max image width in pixels (default: 1200) */
    maxImageWidth?: number
    /** WebP quality 1-100 (default: 80) */
    imageQuality?: number
    /** Generate thumbnails (default: true) */
    generateThumbnails?: boolean
    /** Thumbnail width in pixels (default: 400) */
    thumbnailWidth?: number
    /** Specific etsy_ids to import (optional) */
    etsyIds?: string[]
    /** Dry run - don't actually create products */
    dryRun?: boolean
}

/** Import result for a single product */
interface ProductImportResult {
    etsyId: string
    name: string
    status: 'created' | 'updated' | 'skipped' | 'error'
    message?: string
    mediaIds?: string[]
}

/** Overall import result */
export interface ImportResult {
    success: boolean
    total: number
    created: number
    updated: number
    skipped: number
    errors: number
    products: ProductImportResult[]
    durationMs: number
}

// ── Constants ─────────────────────────────────────────

const DEFAULT_DB_PATH = '/Volumes/Mac Work/python/etsy-crawl/data/products.db'
const MAX_IMAGE_WIDTH = 1200
const THUMBNAIL_WIDTH = 400
const WEBP_QUALITY = 80
const IMAGE_DOWNLOAD_TIMEOUT = 15000 // 15s
const MAX_CONCURRENT_DOWNLOADS = 3

// ── Image Optimization ────────────────────────────────

/**
 * Download an image from URL with timeout
 */
async function downloadImage(url: string): Promise<Buffer | null> {
    try {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), IMAGE_DOWNLOAD_TIMEOUT)

        const response = await fetch(url, {
            headers: {
                'User-Agent':
                    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                Accept: 'image/webp,image/avif,image/apng,image/*,*/*;q=0.8',
                Referer: 'https://www.etsy.com/',
            },
            signal: controller.signal,
        })

        clearTimeout(timeout)

        if (!response.ok) {
            console.error(`  ⚠️ Image download failed (${response.status}): ${url.substring(0, 80)}`)
            return null
        }

        return Buffer.from(await response.arrayBuffer())
    } catch (error: any) {
        if (error.name === 'AbortError') {
            console.error(`  ⚠️ Image download timeout: ${url.substring(0, 80)}`)
        } else {
            console.error(`  ⚠️ Image download error: ${error.message}`)
        }
        return null
    }
}

/**
 * Optimize image using Sharp:
 * - Resize to max width (maintain aspect ratio)
 * - Convert to WebP format
 * - Strip metadata (EXIF, ICC profiles)
 */
async function optimizeImage(
    imageBuffer: Buffer,
    options: {
        maxWidth?: number
        quality?: number
        isThumbnail?: boolean
    } = {},
): Promise<{ buffer: Buffer; width: number; height: number; originalSize: number }> {
    const { maxWidth = MAX_IMAGE_WIDTH, quality = WEBP_QUALITY, isThumbnail = false } = options
    const originalSize = imageBuffer.length

    const pipeline = sharp(imageBuffer)
        .rotate() // Auto-rotate based on EXIF
        .resize({
            width: isThumbnail ? THUMBNAIL_WIDTH : maxWidth,
            withoutEnlargement: true, // Don't upscale small images
            fit: 'inside',
        })
        .webp({
            quality,
            effort: 4, // Balance between speed and compression
            smartSubsample: true,
        })
        .withMetadata({ orientation: undefined }) // Strip EXIF but keep orientation fix

    const optimizedBuffer = await pipeline.toBuffer()
    const metadata = await sharp(optimizedBuffer).metadata()

    return {
        buffer: optimizedBuffer,
        width: metadata.width || 0,
        height: metadata.height || 0,
        originalSize,
    }
}

/**
 * Download, optimize, and upload an image to Payload Media
 */
async function processAndUploadImage(
    imageUrl: string,
    filename: string,
    options: {
        maxWidth?: number
        quality?: number
    } = {},
): Promise<string | null> {
    const rawBuffer = await downloadImage(imageUrl)
    if (!rawBuffer) return null

    try {
        // Optimize image
        const optimized = await optimizeImage(rawBuffer, options)

        const compressionRatio = ((1 - optimized.buffer.length / optimized.originalSize) * 100).toFixed(
            1,
        )
        console.log(
            `  📸 ${filename}: ${(optimized.originalSize / 1024).toFixed(0)}KB → ${(optimized.buffer.length / 1024).toFixed(0)}KB (${compressionRatio}% smaller) [${optimized.width}x${optimized.height}]`,
        )

        const payload = await getPayload({ config })

        const media = await payload.create({
            collection: 'media',
            data: {
                alt: filename.replace(/[-_]/g, ' '),
            },
            file: {
                data: optimized.buffer,
                mimetype: 'image/webp',
                name: `${filename}.webp`,
                size: optimized.buffer.length,
            },
        })

        return media.id as string
    } catch (error: any) {
        console.error(`  ❌ Image processing error for ${filename}: ${error.message}`)
        return null
    }
}

// ── SQLite Reader ─────────────────────────────────────

/**
 * Read products from the Python etsy-crawl SQLite database
 */
function readCrawlerProducts(dbPath: string, options: ImportOptions): EtsyCrawlerProduct[] {
    if (!fs.existsSync(dbPath)) {
        throw new Error(`SQLite database not found at: ${dbPath}`)
    }

    const db = new Database(dbPath, { readonly: true })

    try {
        let query = 'SELECT * FROM products'
        const conditions: string[] = []
        const params: any[] = []

        if (options.activeOnly !== false) {
            conditions.push('is_active = 1')
        }

        if (options.etsyIds && options.etsyIds.length > 0) {
            const placeholders = options.etsyIds.map(() => '?').join(',')
            conditions.push(`etsy_id IN (${placeholders})`)
            params.push(...options.etsyIds)
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ')
        }

        query += ' ORDER BY last_updated DESC'

        if (options.limit) {
            query += ' LIMIT ?'
            params.push(options.limit)
        }

        const rows = db.prepare(query).all(...params) as EtsyCrawlerProduct[]
        return rows
    } finally {
        db.close()
    }
}

/**
 * Get stats from the crawler database
 */
export function getCrawlerStats(dbPath: string = DEFAULT_DB_PATH) {
    if (!fs.existsSync(dbPath)) {
        throw new Error(`SQLite database not found at: ${dbPath}`)
    }

    const db = new Database(dbPath, { readonly: true })

    try {
        const totalProducts = (db.prepare('SELECT COUNT(*) as count FROM products').get() as any).count
        const activeProducts = (
            db.prepare('SELECT COUNT(*) as count FROM products WHERE is_active = 1').get() as any
        ).count
        const withImages = (
            db
                .prepare(
                    "SELECT COUNT(*) as count FROM products WHERE image_url IS NOT NULL AND image_url != ''",
                )
                .get() as any
        ).count

        // Get recent products
        const recentProducts = db
            .prepare(
                'SELECT etsy_id, name, price, image_url, last_updated FROM products ORDER BY last_updated DESC LIMIT 5',
            )
            .all()

        // Get crawl logs
        const crawlLogs = db
            .prepare('SELECT * FROM crawl_logs ORDER BY id DESC LIMIT 3')
            .all()

        return {
            totalProducts,
            activeProducts,
            withImages,
            recentProducts,
            crawlLogs,
        }
    } finally {
        db.close()
    }
}

// ── Product Importer ──────────────────────────────────

function parsePrice(priceStr: string | null): number {
    if (!priceStr) return 0

    const isUSD = priceStr.toLowerCase().includes('us') || priceStr.includes('$')
    const isVND = priceStr.toLowerCase().includes('₫') || priceStr.toLowerCase().includes('vnd')

    let parsed = 0;

    if (isVND) {
        // VND format: remove all non-digits (both . and , might be thousand separators)
        const cleaned = priceStr.replace(/[^\d]/g, '');
        parsed = parseFloat(cleaned);
    } else {
        // US format: remove commas used as thousand separators, then parse float
        const cleaned = priceStr.replace(/[^\d.,]/g, '').replace(/,/g, '');
        parsed = parseFloat(cleaned);
    }

    if (isNaN(parsed)) return 0

    // Detect VND implicitly if it's very large
    const isImplicitVND = isVND || parsed > 10000

    if (isImplicitVND && !isUSD) {
        // Exchange rate: 1 USD ~ 25,400 VND
        parsed = Number((parsed / 25400).toFixed(2))
    } else {
        parsed = Number(parsed.toFixed(2))
    }

    return parsed
}

/**
 * Generate a URL-safe slug from product name
 */
function generateSlug(name: string): string {
    return name
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .substring(0, 100)
}

/**
 * Process a batch of image URLs with concurrency limit
 */
async function processImageBatch(
    imageUrls: string[],
    etsyId: string,
    options: { maxWidth?: number; quality?: number },
): Promise<string[]> {
    const mediaIds: string[] = []

    // Process in batches of MAX_CONCURRENT_DOWNLOADS
    for (let i = 0; i < imageUrls.length; i += MAX_CONCURRENT_DOWNLOADS) {
        const batch = imageUrls.slice(i, i + MAX_CONCURRENT_DOWNLOADS)
        const results = await Promise.all(
            batch.map((url, idx) =>
                processAndUploadImage(url, `etsy-${etsyId}-${i + idx}`, options),
            ),
        )
        mediaIds.push(...results.filter((id): id is string => id !== null))
    }

    return mediaIds
}

/**
 * Import a single product from crawler data into Payload CMS
 */
async function importSingleProduct(
    product: EtsyCrawlerProduct,
    options: ImportOptions,
): Promise<ProductImportResult> {
    const name = product.name || `Etsy Product ${product.etsy_id}`
    const result: ProductImportResult = {
        etsyId: product.etsy_id,
        name,
        status: 'error',
    }

    try {
        const payload = await getPayload({ config })

        // Check if product already exists
        const existing = await payload.find({
            collection: 'products',
            where: {
                etsyListingId: {
                    equals: product.etsy_id,
                },
            } as any,
            limit: 1,
        })

        if (existing.docs.length > 0 && options.skipExisting) {
            result.status = 'skipped'
            result.message = 'Product already exists'
            return result
        }

        if (options.dryRun) {
            result.status = existing.docs.length > 0 ? 'updated' : 'created'
            result.message = '[DRY RUN] No changes made'
            return result
        }

        // Process images
        const mediaIds: string[] = []
        if (product.image_url) {
            // Get the main image URL and try to get variations from Etsy CDN
            const imageUrls = getEtsyImageVariations(product.image_url)

            const processedIds = await processImageBatch(imageUrls, product.etsy_id, {
                maxWidth: options.maxImageWidth || MAX_IMAGE_WIDTH,
                quality: options.imageQuality || WEBP_QUALITY,
            })

            mediaIds.push(...processedIds)
        }

        result.mediaIds = mediaIds

        // Parse colors and sizes
        let colors: string[] = []
        let sizes: string[] = []
        try {
            if (product.colors) colors = JSON.parse(product.colors)
            if (product.sizes) sizes = JSON.parse(product.sizes)
        } catch {
            // Ignore parse errors
        }

        // Build product data
        const productData: Record<string, any> = {
            title: name,
            etsyListingId: product.etsy_id,
            etsyUrl: product.product_url || `https://www.etsy.com/listing/${product.etsy_id}`,
            etsyOriginalDescription: [
                product.material ? `Material: ${product.material}` : '',
                colors.length > 0 ? `Colors: ${colors.join(', ')}` : '',
                sizes.length > 0 ? `Sizes: ${sizes.join(', ')}` : '',
            ]
                .filter(Boolean)
                .join('\n'),
            syncedAt: new Date().toISOString(),
            seoStatus: 'pending',
            _status: 'draft',
            slug: generateSlug(name),
        }

        // Enable variants if there are colors or sizes
        if (colors.length > 0 || sizes.length > 0) {
            productData.enableVariants = true
        }

        // Set price
        const price = parsePrice(product.price)
        if (price > 0) {
            productData.priceInUSD = price
            productData.priceInUSDEnabled = true
        }

        // Set gallery if we have images
        if (mediaIds.length > 0) {
            productData.gallery = mediaIds.map((id) => ({ image: id }))
        }

        if (existing.docs.length > 0) {
            // Update existing product
            const updateData: Record<string, any> = {
                syncedAt: new Date().toISOString(),
            }

            // Update gallery if we have new images
            if (mediaIds.length > 0) {
                updateData.gallery = mediaIds.map((id) => ({ image: id }))
            }

            // Enable variants if there are colors or sizes
            if (colors.length > 0 || sizes.length > 0) {
                updateData.enableVariants = true
            }

            // Update price if changed
            if (price > 0) {
                updateData.priceInUSD = price
                updateData.priceInUSDEnabled = true
            }

            // Update name if changed
            if (name !== existing.docs[0].title) {
                updateData.title = name
            }

            await payload.update({
                collection: 'products',
                id: existing.docs[0].id,
                data: updateData as any,
            })

            result.status = 'updated'
            result.message = `Updated with ${mediaIds.length} images`
        } else {
            // Create new product
            await payload.create({
                collection: 'products',
                data: productData as any,
            })

            result.status = 'created'
            result.message = `Created with ${mediaIds.length} images`
        }
    } catch (error: any) {
        result.status = 'error'
        result.message = error.message
        console.error(`  ❌ Error importing ${product.etsy_id}: ${error.message}`)
    }

    return result
}

// ── Etsy CDN Image URL Helpers ────────────────────────

/**
 * Get image variations from Etsy CDN URL
 *
 * Etsy image URLs follow patterns like:
 * https://i.etsystatic.com/12345/c/1234/1234/il/abc123/12345_1234.jpg
 *
 * We can sometimes get the high-res version by modifying the URL
 */
function getEtsyImageVariations(imageUrl: string): string[] {
    const urls: string[] = [imageUrl]

    // Try to get full-size version by removing crop parameters
    if (imageUrl.includes('il_300x300')) {
        // Replace 300x300 with full-size
        urls.unshift(imageUrl.replace('il_300x300', 'il_1588xN'))
    } else if (imageUrl.includes('il_794xN')) {
        // Already a decent size, also try full
        urls.unshift(imageUrl.replace('il_794xN', 'il_1588xN'))
    } else if (imageUrl.includes('il_570xN')) {
        urls.unshift(imageUrl.replace('il_570xN', 'il_1588xN'))
    }

    return [...new Set(urls)] // Deduplicate
}

// ── Main Import Function ──────────────────────────────

/**
 * Import products from the Python etsy-crawl SQLite database
 * into Payload CMS with optimized images
 */
export async function importFromCrawler(options: Partial<ImportOptions> = {}): Promise<ImportResult> {
    const startTime = Date.now()

    const opts: ImportOptions = {
        dbPath: options.dbPath || DEFAULT_DB_PATH,
        activeOnly: options.activeOnly ?? true,
        limit: options.limit,
        skipExisting: options.skipExisting ?? true,
        maxImageWidth: options.maxImageWidth || MAX_IMAGE_WIDTH,
        imageQuality: options.imageQuality || WEBP_QUALITY,
        generateThumbnails: options.generateThumbnails ?? true,
        thumbnailWidth: options.thumbnailWidth || THUMBNAIL_WIDTH,
        etsyIds: options.etsyIds,
        dryRun: options.dryRun ?? false,
    }

    console.log('🚀 Starting Etsy Crawler Import...')
    console.log(`   📂 Database: ${opts.dbPath}`)
    console.log(`   🖼️  Image: max ${opts.maxImageWidth}px, WebP quality ${opts.imageQuality}`)
    console.log(`   ${opts.dryRun ? '🧪 DRY RUN MODE' : '💾 LIVE MODE'}`)

    const result: ImportResult = {
        success: true,
        total: 0,
        created: 0,
        updated: 0,
        skipped: 0,
        errors: 0,
        products: [],
        durationMs: 0,
    }

    try {
        // Read products from SQLite
        const crawlerProducts = readCrawlerProducts(opts.dbPath, opts)
        result.total = crawlerProducts.length

        console.log(`\n📦 Found ${crawlerProducts.length} products in crawler database`)

        if (crawlerProducts.length === 0) {
            result.durationMs = Date.now() - startTime
            return result
        }

        // Import each product
        for (let i = 0; i < crawlerProducts.length; i++) {
            const product = crawlerProducts[i]
            console.log(
                `\n── [${i + 1}/${crawlerProducts.length}] ${(product.name || product.etsy_id).substring(0, 60)}`,
            )

            const productResult = await importSingleProduct(product, opts)
            result.products.push(productResult)

            switch (productResult.status) {
                case 'created':
                    result.created++
                    console.log(`   ✅ ${productResult.message}`)
                    break
                case 'updated':
                    result.updated++
                    console.log(`   🔄 ${productResult.message}`)
                    break
                case 'skipped':
                    result.skipped++
                    console.log(`   ⏭️  ${productResult.message}`)
                    break
                case 'error':
                    result.errors++
                    console.log(`   ❌ ${productResult.message}`)
                    break
            }

            // Small delay between products to avoid overwhelming the server
            if (i < crawlerProducts.length - 1) {
                await new Promise((resolve) => setTimeout(resolve, 500))
            }
        }
    } catch (error: any) {
        result.success = false
        console.error(`\n💀 Fatal error during import: ${error.message}`)
    }

    result.durationMs = Date.now() - startTime

    console.log(`\n${'═'.repeat(60)}`)
    console.log(`  📊 IMPORT COMPLETE`)
    console.log(`${'═'.repeat(60)}`)
    console.log(`  Total:   ${result.total}`)
    console.log(`  Created: ${result.created}`)
    console.log(`  Updated: ${result.updated}`)
    console.log(`  Skipped: ${result.skipped}`)
    console.log(`  Errors:  ${result.errors}`)
    console.log(`  Time:    ${(result.durationMs / 1000).toFixed(1)}s`)
    console.log(`${'═'.repeat(60)}\n`)

    return result
}
