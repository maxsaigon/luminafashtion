/**
 * Debug: Analyze raw markdown from /c/clothing to understand listing format
 */

import 'dotenv/config'
import FirecrawlApp from '@mendable/firecrawl-js'
import * as fs from 'fs'

async function main() {
    const apiKey = process.env.FIRECRAWL_API_KEY!
    const app = new FirecrawlApp({ apiKey })
    const firecrawl = (app as any).v1 || app

    console.log('🔍 Crawling /c/clothing...')
    const result = await firecrawl.scrapeUrl('https://www.etsy.com/c/clothing', {
        formats: ['markdown'],
        waitFor: 5000,
    })

    const md = result.markdown as string
    console.log(`✅ Got ${md.length} chars\n`)

    // Save full markdown for analysis
    fs.writeFileSync('/tmp/etsy-clothing.md', md)
    console.log('Saved to /tmp/etsy-clothing.md\n')

    // Find all listing URLs
    const listingUrls = [...md.matchAll(/https:\/\/www\.etsy\.com\/listing\/(\d+)([^\s)\]]*)/g)]
    const uniqueIds = new Set(listingUrls.map(m => m[1]))
    console.log(`Found ${listingUrls.length} listing URLs (${uniqueIds.size} unique)\n`)

    // Show the context around first 5 listing URLs to understand the format
    const shownIds = new Set<string>()
    let count = 0
    for (const match of listingUrls) {
        if (shownIds.has(match[1]) || count >= 8) continue
        shownIds.add(match[1])
        count++

        const contextStart = Math.max(0, match.index! - 400)
        const contextEnd = Math.min(md.length, match.index! + match[0].length + 400)
        const context = md.substring(contextStart, contextEnd)

        console.log(`\n${'═'.repeat(60)}`)
        console.log(`LISTING #${count} (ID: ${match[1]})`)
        console.log('─'.repeat(60))
        console.log(context)
        console.log('─'.repeat(60))
    }
}

main().catch(console.error)
