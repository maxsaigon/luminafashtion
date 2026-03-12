import fs from 'fs'
import path from 'path'
import type { CollectionSlug, File, GlobalSlug, Payload, PayloadRequest } from 'payload'

import { Address, Media, Transaction, VariantOption } from '@/payload-types'
import { contactFormData } from './contact-form'
import { contactPageData } from './contact-page'
import { homePageData } from './home'
import { imageHatData } from './image-hat'
import { imageHero1Data } from './image-hero-1'
import { imageTshirtBlackData } from './image-tshirt-black'
import { imageTshirtWhiteData } from './image-tshirt-white'
import { productHatData } from './product-hat'
import { productTshirtData, productTshirtVariant } from './product-tshirt'

const collections: CollectionSlug[] = [
  'categories',
  'media',
  'pages',
  'products',
  'forms',
  'form-submissions',
  'variants',
  'variantOptions',
  'variantTypes',
  'carts',
  'transactions',
  'addresses',
  'orders',
]

const categories = ['Accessories', 'T-Shirts', 'Hats']

const sizeVariantOptions = [
  { label: 'S', value: 's' },
  { label: 'M', value: 'm' },
  { label: 'L', value: 'l' },
  { label: 'XL', value: 'xl' },
  { label: '2XL', value: '2xl' },
  { label: '3XL', value: '3xl' },
  { label: '4XL', value: '4xl' },
  { label: '5XL', value: '5xl' },
]

const colorVariantOptions = [
  { label: 'Black', value: 'black' },
  { label: 'White', value: 'white' },
  { label: 'Red', value: 'red' },
  { label: 'Blue', value: 'blue' },
  { label: 'Green', value: 'green' },
  { label: 'Yellow', value: 'yellow' },
  { label: 'Grey', value: 'grey' },
]

const globals: GlobalSlug[] = ['navigation', 'store-settings']

const baseAddressUSData: Transaction['billingAddress'] = {
  title: 'Dr.',
  firstName: 'Otto',
  lastName: 'Octavius',
  phone: '1234567890',
  company: 'Oscorp',
  addressLine1: '123 Main St',
  addressLine2: 'Suite 100',
  city: 'New York',
  state: 'NY',
  postalCode: '10001',
  country: 'US',
}

const baseAddressUKData: Transaction['billingAddress'] = {
  title: 'Mr.',
  firstName: 'Oliver',
  lastName: 'Twist',
  phone: '1234567890',
  addressLine1: '48 Great Portland St',
  city: 'London',
  postalCode: 'W1W 7ND',
  country: 'GB',
}

// Next.js revalidation errors are normal when seeding the database without a server running
// i.e. running `yarn seed` locally instead of using the admin UI within an active app
// The app is not running to revalidate the pages and so the API routes are not available
// These error messages can be ignored: `Error hitting revalidate route for...`
export const seed = async ({
  payload,
  req,
}: {
  payload: Payload
  req: PayloadRequest
}): Promise<void> => {
  payload.logger.info('Seeding database...')

  payload.logger.info(`— Clearing collections and globals...`)

  // clear the database
  await Promise.all(
    globals.map((global) =>
      payload.updateGlobal({
        slug: global,
        data: (global === 'navigation' ? { headerMenu: [], footerMenu: [] } : { storeName: 'Lumina Fashion' }) as any,
        depth: 0,
        context: { disableRevalidate: true },
      }),
    ),
  )

  for (const collection of collections) {
    await payload.db.deleteMany({ collection, req, where: {} })
    if (payload.collections[collection].config.versions) {
      await payload.db.deleteVersions({ collection, req, where: {} })
    }
  }

  payload.logger.info(`— Seeding customer and customer data...`)

  await payload.delete({
    collection: 'users',
    depth: 0,
    where: { email: { equals: 'customer@example.com' } },
  })

  payload.logger.info(`— Seeding media...`)

  const [imageHatBuffer, imageTshirtBlackBuffer, imageTshirtWhiteBuffer, heroBuffer] =
    await Promise.all([
      fetchFileByURL('https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/ecommerce/src/endpoints/seed/hat-logo.png'),
      fetchFileByURL('https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/ecommerce/src/endpoints/seed/tshirt-black.png'),
      fetchFileByURL('https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/ecommerce/src/endpoints/seed/tshirt-white.png'),
      fetchFileByURL('https://raw.githubusercontent.com/payloadcms/payload/refs/heads/main/templates/website/src/endpoints/seed/image-hero1.webp'),
    ])

  const [customer, imageHat, imageTshirtBlack, imageTshirtWhite, imageHero] = await Promise.all([
    payload.create({
      collection: 'users',
      data: { name: 'Customer', email: 'customer@example.com', password: 'password', roles: ['customer'] },
    }),
    payload.create({ collection: 'media', data: imageHatData, file: imageHatBuffer }),
    payload.create({ collection: 'media', data: imageTshirtBlackData, file: imageTshirtBlackBuffer }),
    payload.create({ collection: 'media', data: imageTshirtWhiteData, file: imageTshirtWhiteBuffer }),
    payload.create({ collection: 'media', data: imageHero1Data, file: heroBuffer }),
  ])

  const categoryDocs = await Promise.all(
    categories.map((category) =>
      payload.create({
        collection: 'categories',
        data: { title: category, slug: category.toLowerCase().replace(/\s+/g, '-') },
      }),
    ),
  )
  const accessoriesCategory = categoryDocs[0]
  const tshirtsCategory = categoryDocs[1]
  const hatsCategory = categoryDocs[2]

  payload.logger.info(`— Seeding variant types and options...`)

  const sizeVariantType = await payload.create({
    collection: 'variantTypes',
    data: { name: 'size', label: 'Size' },
  })

  const sizeVariantOptionsResults: VariantOption[] = []
  for (const option of sizeVariantOptions) {
    const result = await payload.create({
      collection: 'variantOptions',
      data: { ...option, variantType: sizeVariantType.id },
    })
    sizeVariantOptionsResults.push(result)
  }

  const colorVariantType = await payload.create({
    collection: 'variantTypes',
    data: { name: 'color', label: 'Color' },
  })

  const colorVariantOptionsResults: VariantOption[] = []
  for (const option of colorVariantOptions) {
    const result = await payload.create({
      collection: 'variantOptions',
      data: { ...option, variantType: colorVariantType.id },
    })
    colorVariantOptionsResults.push(result)
  }

  const black = colorVariantOptionsResults.find(o => o.value === 'black')!
  const white = colorVariantOptionsResults.find(o => o.value === 'white')!
  const allColors = colorVariantOptionsResults
  const allSizes = sizeVariantOptionsResults

  payload.logger.info(`— Seeding POD products...`)

  async function readLocalFile(filename: string): Promise<File> {
    const filePath = path.join(process.cwd(), 'seed-images', filename)
    const data = fs.readFileSync(filePath)
    return {
      name: filename,
      data: Buffer.from(data),
      mimetype: 'image/png',
      size: data.byteLength,
    }
  }

  const [podImg1, podImg2, podImg3] = await Promise.all([
    readLocalFile('cyberpunk.png'),
    readLocalFile('vintage.png'),
    readLocalFile('minimalist.png'),
  ])

  const [podMedia1, podMedia2, podMedia3] = await Promise.all([
    payload.create({ collection: 'media', data: { alt: 'Cyberpunk' }, file: podImg1 }),
    payload.create({ collection: 'media', data: { alt: 'Vintage' }, file: podImg2 }),
    payload.create({ collection: 'media', data: { alt: 'Minimalist' }, file: podImg3 }),
  ])

  const podThemes = [
    { title: 'Cyberpunk Neon Horizon', slug: 'cyberpunk-neon', img: podMedia1, desc: 'Futuristic neon city. Size S-5XL, 7 colors.' },
    { title: 'Lost Peaks National Park', slug: 'lost-peaks', img: podMedia2, desc: 'Vintage mountain lake. Size S-5XL, 7 colors.' },
    { title: 'Minimalist Soul Abstract', slug: 'minimalist-soul', img: podMedia3, desc: 'Elegant line art. Size S-5XL, 7 colors.' },
    { title: 'Retro Wave 80s Synth', slug: 'retro-wave', img: podMedia1, desc: '80s synthwave vibe. Size S-5XL, 7 colors.' },
    { title: 'Kawaii Ramen Cat', slug: 'kawaii-cat', img: podMedia3, desc: 'Cute cat eating ramen. Size S-5XL, 7 colors.' },
    { title: 'Dark Academia Library', slug: 'dark-academia', img: podMedia2, desc: 'Classic vintage books. Size S-5XL, 7 colors.' },
    { title: 'Boho Moon Garden', slug: 'boho-moon', img: podMedia3, desc: 'Celestial floral art. Size S-5XL, 7 colors.' },
    { title: 'Galactic Explorer', slug: 'galactic-explorer', img: podMedia1, desc: 'Epic space explorer. Size S-5XL, 7 colors.' },
    { title: 'Urban Graffiti Edge', slug: 'urban-graffiti', img: podMedia1, desc: 'Bold street art. Size S-5XL, 7 colors.' },
    { title: 'Zen Water Lily', slug: 'zen-meditation', img: podMedia3, desc: 'Peaceful zen stones. Size S-5XL, 7 colors.' },
  ]

  for (const theme of podThemes) {
    const product = await payload.create({
      collection: 'products',
      depth: 0,
      data: productTshirtData({
        title: theme.title,
        slug: theme.slug,
        priceInUSD: 2499,
        galleryImages: [{ image: theme.img }],
        metaImage: theme.img as Media,
        contentImage: imageHero,
        variantTypes: [colorVariantType, sizeVariantType],
        categories: [tshirtsCategory],
        relatedProducts: [],
      }),
    })

    for (const color of allColors) {
      const variantPromises = allSizes.map(size =>
        payload.create({
          collection: 'variants',
          depth: 0,
          data: productTshirtVariant({
            product,
            variantOptions: [size, color],
            inventory: 100,
            priceInUSD: 2499,
          }),
        })
      )
      await Promise.all(variantPromises)
    }
  }

  payload.logger.info(`— Seeding other products...`)

  const productHat = await payload.create({
    collection: 'products',
    depth: 0,
    data: productHatData({
      galleryImage: imageHat,
      metaImage: imageHat,
      variantTypes: [colorVariantType],
      categories: [hatsCategory],
      relatedProducts: [],
    }),
  })

  const productTshirt = await payload.create({
    collection: 'products',
    depth: 0,
    data: productTshirtData({
      galleryImages: [
        { image: imageTshirtBlack, variantOption: black },
        { image: imageTshirtWhite, variantOption: white },
      ],
      metaImage: imageTshirtBlack,
      contentImage: imageHero,
      variantTypes: [colorVariantType, sizeVariantType],
      categories: [tshirtsCategory],
      relatedProducts: [productHat],
    }),
  })

  // Basic variants for the core tshirt
  for (const color of [black, white]) {
    await Promise.all(allSizes.map(size =>
      payload.create({
        collection: 'variants',
        depth: 0,
        data: productTshirtVariant({ product: productTshirt, variantOptions: [size, color] }),
      })
    ))
  }

  payload.logger.info(`— Seeding contact form...`)

  const contactForm = await payload.create({
    collection: 'forms',
    depth: 0,
    data: contactFormData(),
  })

  payload.logger.info(`— Seeding pages...`)

  const [homePage] = await Promise.all([
    payload.create({
      collection: 'pages',
      depth: 0,
      data: homePageData({ contentImage: imageHero, metaImage: imageHat }),
    }),
    payload.create({
      collection: 'pages',
      depth: 0,
      data: contactPageData({ contactForm }),
    }),
  ])

  payload.logger.info(`— Seeding addresses...`)

  await payload.create({
    collection: 'addresses',
    depth: 0,
    data: { customer: customer.id, ...(baseAddressUSData as Address) },
  })

  payload.logger.info(`— Seeding globals...`)

  await Promise.all([
    payload.updateGlobal({
      slug: 'navigation',
      data: {
        headerMenu: [
          { label: 'Home', link: '/' },
          { label: 'Shop', link: '/shop' },
          { label: 'Account', link: '/account' },
        ],
        footerMenu: [
          { label: 'Admin', link: '/admin' },
          { label: 'Find my order', link: '/find-order' },
        ]
      },
    }),
    payload.updateGlobal({
      slug: 'store-settings',
      data: {
        storeName: 'Lumina Fashion',
      },
    }),
  ])

  payload.logger.info('Seeded database successfully!')
}

async function fetchFileByURL(url: string): Promise<File> {
  const res = await fetch(url, {
    credentials: 'include',
    method: 'GET',
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch file from ${url}, status: ${res.status}`)
  }

  const data = await res.arrayBuffer()

  return {
    name: url.split('/').pop() || `file-${Date.now()}`,
    data: Buffer.from(data),
    mimetype: `image/${url.split('.').pop()}`,
    size: data.byteLength,
  }
}
