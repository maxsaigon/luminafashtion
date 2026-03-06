/**
 * Cron Job Scheduler
 * Manages scheduled tasks for Etsy sync and SEO optimization
 *
 * Usage:
 * - On VPS: Import and call `startScheduler()` from a startup script
 * - On Vercel: Use Vercel Cron Jobs via API routes
 */

import { syncEtsyTrends } from '../etsy/sync'
import { optimizePendingSEO } from '../seo/optimizer'

interface ScheduledJob {
    name: string
    cronExpression: string
    handler: () => Promise<void>
    lastRun?: Date
    isRunning: boolean
}

const jobs: ScheduledJob[] = [
    {
        name: 'sync-etsy-trends',
        cronExpression: '0 */6 * * *', // Every 6 hours
        handler: async () => {
            const result = await syncEtsyTrends()
            console.log(`[Cron] Etsy sync: ${result.synced} synced, ${result.errors} errors`)
        },
        isRunning: false,
    },
    {
        name: 'optimize-seo',
        cronExpression: '30 * * * *', // Every hour at :30
        handler: async () => {
            const result = await optimizePendingSEO()
            console.log(`[Cron] SEO optimization: ${result.optimized} optimized, ${result.failed} failed`)
        },
        isRunning: false,
    },
]

/**
 * Start the cron scheduler (for VPS deployment)
 * Uses node-cron for scheduling
 */
export async function startScheduler(): Promise<void> {
    try {
        const cron = await import('node-cron')

        for (const job of jobs) {
            cron.default.schedule(job.cronExpression, async () => {
                if (job.isRunning) {
                    console.log(`[Cron] Skipping ${job.name} - already running`)
                    return
                }

                job.isRunning = true
                console.log(`[Cron] Starting ${job.name}...`)

                try {
                    await job.handler()
                    job.lastRun = new Date()
                } catch (error) {
                    console.error(`[Cron] Error in ${job.name}:`, error)
                } finally {
                    job.isRunning = false
                }
            })

            console.log(`[Cron] Scheduled ${job.name}: ${job.cronExpression}`)
        }

        console.log('🕐 All cron jobs scheduled')
    } catch (error) {
        console.error('Failed to start scheduler:', error)
    }
}

/**
 * Run a specific job by name (for Vercel Cron or manual trigger)
 */
export async function runJob(
    jobName: string,
): Promise<{ success: boolean; message: string }> {
    const job = jobs.find((j) => j.name === jobName)
    if (!job) {
        return { success: false, message: `Job ${jobName} not found` }
    }

    if (job.isRunning) {
        return { success: false, message: `Job ${jobName} is already running` }
    }

    job.isRunning = true
    try {
        await job.handler()
        job.lastRun = new Date()
        return { success: true, message: `Job ${jobName} completed successfully` }
    } catch (error) {
        return {
            success: false,
            message: `Job ${jobName} failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        }
    } finally {
        job.isRunning = false
    }
}

/**
 * Get status of all jobs
 */
export function getJobsStatus(): Array<{
    name: string
    cron: string
    isRunning: boolean
    lastRun: string | null
}> {
    return jobs.map((job) => ({
        name: job.name,
        cron: job.cronExpression,
        isRunning: job.isRunning,
        lastRun: job.lastRun?.toISOString() ?? null,
    }))
}
