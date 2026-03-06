/**
 * API Route: Trigger Etsy Trend Sync
 * POST /api/cron/sync-etsy
 *
 * Protected by CRON_SECRET to prevent unauthorized access.
 * Can be triggered by:
 * - Vercel Cron Jobs
 * - External scheduler (e.g., GitHub Actions)
 * - Admin panel button
 */

import { NextRequest, NextResponse } from 'next/server'
import { syncEtsyTrends } from '@/services/etsy/sync'

export async function POST(request: NextRequest): Promise<NextResponse> {
    // Verify cron secret
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const result = await syncEtsyTrends()
        return NextResponse.json({
            success: true,
            ...result,
            timestamp: new Date().toISOString(),
        })
    } catch (error) {
        console.error('Etsy sync API error:', error)
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            },
            { status: 500 },
        )
    }
}

// Also support GET for Vercel Cron
export async function GET(request: NextRequest): Promise<NextResponse> {
    return POST(request)
}
