import 'dotenv/config'
import { importFromCrawler } from './src/services/etsy/importer'

async function run() {
    console.log('Starting Etsy import script for variants/usd update...')
    await importFromCrawler({
        limit: 5,
        skipExisting: false // force update existing products so we can see the changes
    })
    console.log('Import completed successfully.')
    process.exit(0)
}

run().catch((err) => {
    console.error(err)
    process.exit(1)
})
