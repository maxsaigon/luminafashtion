import 'dotenv/config'
import { importFromCrawler } from './src/services/etsy/importer'

async function run() {
    await importFromCrawler({
        skipExisting: false,
        limit: undefined // Import all
    })
    process.exit(0)
}

run().catch(console.error)
