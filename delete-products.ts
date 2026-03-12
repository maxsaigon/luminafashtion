import 'dotenv/config'
import { getPayload } from 'payload'
import configPromise from './src/payload.config'

async function run() {
    const config = await configPromise
    const payload = await getPayload({ config })

    console.log('Fetching all products...')
    let hasMore = true
    let page = 1
    let totalDeleted = 0

    while (hasMore) {
        const products = await payload.find({
            collection: 'products',
            limit: 100,
            page
        })

        if (products.docs.length === 0) {
            hasMore = false
            break
        }

        console.log(`Deleting page ${page} (${products.docs.length} products)...`)

        for (const product of products.docs) {
            await payload.delete({
                collection: 'products',
                id: product.id
            })
            totalDeleted++
        }

        // We don't increment page because we are deleting items, so the next 100 items will shift to page 1
    }

    console.log(`Successfully deleted ${totalDeleted} products.`)
    process.exit(0)
}

run().catch((err) => {
    console.error(err)
    process.exit(1)
})
