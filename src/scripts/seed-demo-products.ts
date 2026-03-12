import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../payload.config'

const sizes = ['xs', 's', 'm', 'l', 'xl', '2xl', '3xl', '4xl', '5xl']
const colors = ['black', 'white', 'red', 'blue', 'green']

async function run() {
  const payload = await getPayload({ config })
  payload.logger.info('Starting demo products seed...')

  // Get or Create Variant Types
  let sizeType = await payload.find({ collection: 'variantTypes', where: { name: { equals: 'size' } } })
  if (!sizeType.docs.length) {
    await payload.create({ collection: 'variantTypes', data: { name: 'size', label: 'Size' } })
    sizeType = await payload.find({ collection: 'variantTypes', where: { name: { equals: 'size' } } })
  }
  const sizeTypeId = sizeType.docs[0].id

  let colorType = await payload.find({ collection: 'variantTypes', where: { name: { equals: 'color' } } })
  if (!colorType.docs.length) {
    await payload.create({ collection: 'variantTypes', data: { name: 'color', label: 'Color' } })
    colorType = await payload.find({ collection: 'variantTypes', where: { name: { equals: 'color' } } })
  }
  const colorTypeId = colorType.docs[0].id

  // Get or Create Size Options
  const sizeOptionsMap: Record<string, string> = {}
  for (const size of sizes) {
    let opt = await payload.find({ collection: 'variantOptions', where: { value: { equals: size }, variantType: { equals: sizeTypeId } } })
    if (!opt.docs.length) {
      await payload.create({ collection: 'variantOptions', data: { value: size, label: size.toUpperCase(), variantType: sizeTypeId } })
      opt = await payload.find({ collection: 'variantOptions', where: { value: { equals: size }, variantType: { equals: sizeTypeId } } })
    }
    sizeOptionsMap[size] = opt.docs[0].id
  }

  // Get or Create Color Options
  const colorOptionsMap: Record<string, string> = {}
  for (const color of colors) {
    let opt = await payload.find({ collection: 'variantOptions', where: { value: { equals: color }, variantType: { equals: colorTypeId } } })
    if (!opt.docs.length) {
      await payload.create({ collection: 'variantOptions', data: { value: color, label: color.charAt(0).toUpperCase() + color.slice(1), variantType: colorTypeId } })
      opt = await payload.find({ collection: 'variantOptions', where: { value: { equals: color }, variantType: { equals: colorTypeId } } })
    }
    colorOptionsMap[color] = opt.docs[0].id
  }

  // Get Media
  const mediaItems = await payload.find({ collection: 'media', limit: 1 })
  const mediaId = mediaItems.docs.length > 0 ? mediaItems.docs[0].id : undefined

  // Get Category
  let categoryItems = await payload.find({ collection: 'categories', limit: 1 })
  let categoryId = categoryItems.docs.length > 0 ? categoryItems.docs[0].id : undefined
  if (!categoryId) {
    const newCat = await payload.create({ collection: 'categories', data: { title: 'Demo Collection', slug: 'demo-collection' } })
    categoryId = newCat.id
  }

  for (let i = 1; i <= 10; i++) {
    const productTitle = `Áo Demo Size Màu Đặc Biệt ${i}`
    const productSlug = `ao-demo-size-mau-${i}`
    payload.logger.info(`Creating ${productTitle}...`)
    
    // Check if exists
    const existing = await payload.find({ collection: 'products', where: { slug: { equals: productSlug } } })
    if (existing.docs.length > 0) {
        payload.logger.info(`${productTitle} already exists. Skipping...`)
        continue
    }

    const product = await payload.create({
      collection: 'products',
      data: {
        title: productTitle,
        slug: productSlug,
        enableVariants: true,
        variantTypes: [colorTypeId, sizeTypeId],
        inventory: 100,
        _status: 'published',
        productStatus: 'in_stock',
        seoStatus: 'pending',
        categories: [categoryId],
        gallery: mediaId ? [{ image: mediaId }] : undefined,
      } as any
    })

    // Create combinations
    for (let c = 0; c < colors.length; c++) {
      for (let s = 0; s < sizes.length; s++) {
        const color = colors[c]
        const size = sizes[s]
        
        const basePrice = 200000 + (i * 10000) // Gia cho tung san pham 200k, 210k
        const sizeMultiplier = s * 10000 // Size tang dan 10k
        const colorMultiplier = c * 5000 // Mau tang 5k
        
        const price = basePrice + sizeMultiplier + colorMultiplier
        
        await payload.create({
          collection: 'variants',
          data: {
            product: product.id,
            options: [colorOptionsMap[color], sizeOptionsMap[size]],
            inventory: 50,
            priceInUSDEnabled: true,
            priceInUSD: price,
            _status: 'published',
          }
        })
      }
    }
  }

  payload.logger.info('Demo products seeded successfully!')
  process.exit(0)
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})
