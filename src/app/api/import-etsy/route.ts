/**
 * API Route: Import Products from Etsy Crawler
 *
 * Endpoints:
 *   GET  /api/import-etsy          → Get crawler database stats & preview
 *   POST /api/import-etsy          → Import products from crawler DB
 *   POST /api/import-etsy?dry=true → Dry run (preview what would be imported)
 *
 * Authentication: CRON_SECRET (Bearer token) or Payload admin session
 *
 * POST Body (all optional):
 * {
 *   "dbPath": "/path/to/products.db",   // Custom DB path
 *   "limit": 10,                         // Max products to import
 *   "activeOnly": true,                  // Only active products
 *   "skipExisting": true,                // Skip already-imported products
 *   "etsyIds": ["123", "456"],           // Import specific products
 *   "maxImageWidth": 1200,               // Max image width (px)
 *   "imageQuality": 80,                  // WebP quality (1-100)
 *   "dryRun": false                      // Preview mode
 * }
 */

import { getCrawlerStats, importFromCrawler, type ImportOptions } from '@/services/etsy/importer'
import config from '@payload-config'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

// ── Auth Helper ───────────────────────────────────────

async function isAuthorized(request: NextRequest): Promise<boolean> {
    // Method 1: CRON_SECRET bearer token
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET
    if (cronSecret && cronSecret !== 'your-cron-secret-here' && authHeader === `Bearer ${cronSecret}`) {
        return true
    }

    // Method 2: Payload admin session cookie
    try {
        const payload = await getPayload({ config })
        const cookies = request.headers.get('cookie') || ''

        // Extract payload-token from cookies
        const tokenMatch = cookies.match(/payload-token=([^;]+)/)
        if (tokenMatch) {
            const token = tokenMatch[1]
            // Verify the token
            const { user } = await payload.auth({
                headers: request.headers,
            })
            if (user && (user as any).roles?.includes('admin')) {
                return true
            }
        }
    } catch {
        // Auth check failed, that's ok
    }

    // Method 3: Allow in development mode without auth
    if (process.env.NODE_ENV === 'development') {
        return true
    }

    return false
}

// ── GET: Database Stats ───────────────────────────────

export async function GET(request: NextRequest): Promise<NextResponse> {
    if (!(await isAuthorized(request))) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = request.nextUrl.searchParams
    const dbPath = searchParams.get('dbPath') || undefined

    try {
        const stats = getCrawlerStats(dbPath)

        return NextResponse.json({
            success: true,
            database: dbPath || '/Volumes/Mac Work/python/etsy-crawl/data/products.db',
            stats,
            _help: {
                import: 'POST /api/import-etsy to import products',
                dryRun: 'POST /api/import-etsy with {"dryRun": true} to preview',
                options: {
                    dbPath: 'Path to SQLite database',
                    limit: 'Max products to import',
                    activeOnly: 'Only import active products (default: true)',
                    skipExisting: 'Skip already-imported products (default: true)',
                    etsyIds: 'Array of specific Etsy IDs to import',
                    maxImageWidth: 'Max image width in px (default: 1200)',
                    imageQuality: 'WebP quality 1-100 (default: 80)',
                    dryRun: 'Preview mode, no changes (default: false)',
                },
            },
        })
    } catch (error: any) {
        return NextResponse.json(
            {
                success: false,
                error: error.message,
            },
            { status: 500 },
        )
    }
}

// ── POST: Import Products ─────────────────────────────

export async function POST(request: NextRequest): Promise<NextResponse> {
    if (!(await isAuthorized(request))) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Parse request body
        let body: Partial<ImportOptions> = {}
        try {
            body = await request.json()
        } catch {
            // Empty body is ok, use defaults
        }

        // Check for dry run in query params too
        const searchParams = request.nextUrl.searchParams
        if (searchParams.get('dry') === 'true') {
            body.dryRun = true
        }

        // Validate options
        if (body.limit && (body.limit < 1 || body.limit > 100)) {
            return NextResponse.json(
                { error: 'Limit must be between 1 and 100' },
                { status: 400 },
            )
        }

        if (body.imageQuality && (body.imageQuality < 1 || body.imageQuality > 100)) {
            return NextResponse.json(
                { error: 'Image quality must be between 1 and 100' },
                { status: 400 },
            )
        }

        if (body.maxImageWidth && (body.maxImageWidth < 200 || body.maxImageWidth > 4000)) {
            return NextResponse.json(
                { error: 'Max image width must be between 200 and 4000' },
                { status: 400 },
            )
        }

        // Run import
        const result = await importFromCrawler(body)

        return NextResponse.json({
            ...result,
            timestamp: new Date().toISOString(),
        })
    } catch (error: any) {
        console.error('Import API error:', error)
        return NextResponse.json(
            {
                success: false,
                error: error.message,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
            },
            { status: 500 },
        )
    }
}
