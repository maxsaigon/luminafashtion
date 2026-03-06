/**
 * API Route: Cron Jobs Status
 * GET /api/cron/status
 *
 * Returns the status of all scheduled jobs.
 */

import { NextRequest, NextResponse } from 'next/server'
import { getJobsStatus } from '@/services/scheduler/cron'

export async function GET(request: NextRequest): Promise<NextResponse> {
    const authHeader = request.headers.get('authorization')
    const cronSecret = process.env.CRON_SECRET

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json({
        jobs: getJobsStatus(),
        timestamp: new Date().toISOString(),
    })
}
