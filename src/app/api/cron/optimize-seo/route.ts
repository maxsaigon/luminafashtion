/**
 * API Route: Trigger AI SEO Optimization
 * POST /api/cron/optimize-seo
 *
 * Processes products with seoStatus='pending' and generates
 * AI-powered SEO content using OpenAI GPT-4o.
 */

import { NextRequest, NextResponse } from 'next/server'
import { optimizePendingSEO } from '@/services/seo/optimizer'

export async function POST(request: NextRequest): Promise<NextResponse> {
    // Verify cron secret
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const result = await optimizePendingSEO()
        return NextResponse.json({
            success: true,
            ...result,
            timestamp: new Date().toISOString(),
        })
    } catch (error) {
        console.error('SEO optimization API error:', error)
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 },
        )
    }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
    return POST(request)
}
