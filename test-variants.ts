import 'dotenv/config'
import { getPayload } from 'payload'
import configPromise from './src/payload.config'

async function checkVariants() {
    const payload = await getPayload({ config: configPromise })

    // Check total products
    const products = await payload.find({ collection: 'products', limit: 1 })
    console.log(`Total Products: ${products.totalDocs}`)

    // Check total variant options
    const options = await payload.find({ collection: 'variantOptions', limit: 1 })
    console.log(`Total Variant Options: ${options.totalDocs}`)

    // Check total variants
    const variants = await payload.find({ collection: 'variants', limit: 1000 })
    console.log(`Total Variants Created: ${variants.totalDocs}`)

    if (variants.docs.length > 0) {
        console.log('\nSample Variant:')
        console.log(JSON.stringify(variants.docs[0], null, 2))
    }

    process.exit(0)
}

checkVariants().catch(console.error)
