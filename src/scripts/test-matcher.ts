import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

async function run() {
  const payload = await getPayload({ config })
  const products = await payload.find({
    collection: 'products',
    where: { slug: { equals: 'ao-demo-size-mau-1' } },
    depth: 2
  })
  if (products.docs.length === 0) return console.log('Product not found')
  const product = products.docs[0]
  
  // Simulated URL params
  const currentOptions = [
    "69a0065640211a3ca5deccdc", // size URL param from subagent
    "69a0065640211a3ca5decd01"  // color URL param from subagent
  ]

  const variants = product.variants?.docs || []
  console.log(`Checking ${variants.length} variants against currentOptions:`, currentOptions)
  
  let matchFound = false
  for (const variant of variants) {
    if (typeof variant !== 'object' || !variant.options) continue
    
    const isMatch = variant.options.every((variantOption) => {
      const idStr = typeof variantOption !== 'object' ? String(variantOption) : String(variantOption.id)
      return currentOptions.includes(idStr)
    })
    
    if (isMatch) {
      console.log('MATCH FOUND! Variant ID:', variant.id)
      console.log('Variant details:', JSON.stringify(variant.options, null, 2))
      matchFound = true
    }
  }

  if (!matchFound) {
    console.log('NO MATCH FOUND! Let\'s inspect the options of the first variant:')
    console.log(JSON.stringify(variants[0].options, null, 2))
    
    console.log('Let\'s check ALL variants to see if ANY has the color ID', currentOptions[1])
    let hasColor = false
    for (const v of variants) {
       if (typeof v !== 'object' || !v.options) continue
       for (const opt of v.options) {
          const id = typeof opt !== 'object' ? String(opt) : String(opt.id)
          if (id === currentOptions[1]) hasColor = true
       }
    }
    console.log('Any variant has Color ID?', hasColor)
  }
  process.exit(0)
}

run()
