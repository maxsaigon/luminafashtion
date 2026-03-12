import type { Media, Product } from '@/payload-types'

import { FeatureHighlights } from '@/blocks/FeatureHighlights/Component'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Gallery } from '@/components/product/Gallery'
import { ProductDescription } from '@/components/product/ProductDescription'
import { ProductGridItem } from '@/components/ProductGridItem'
import configPromise from '@payload-config'
import { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { Suspense } from 'react'

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery = product.gallery?.filter((item) => typeof item.image === 'object') || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const canIndex = product._status === 'published'

  const seoImage = metaImage || (gallery.length ? (gallery[0]?.image as Media) : undefined)

  return {
    description: product.meta?.description || '',
    openGraph: seoImage?.url
      ? {
        images: [
          {
            alt: seoImage?.alt,
            height: seoImage.height!,
            url: seoImage?.url,
            width: seoImage.width!,
          },
        ],
      }
      : null,
    robots: {
      follow: canIndex,
      googleBot: {
        follow: canIndex,
        index: canIndex,
      },
      index: canIndex,
    },
    title: product.meta?.title || product.title,
  }
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({
        ...item,
        image: item.image as Media,
      })) || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const hasStock = true // POD products are always in stock

  let price = product.priceInUSD

  if (product.enableVariants && product?.variants?.docs?.length) {
    price = product?.variants?.docs?.reduce((acc, variant) => {
      if (typeof variant === 'object' && variant?.priceInUSD && acc && variant?.priceInUSD > acc) {
        return variant.priceInUSD
      }
      return acc
    }, price)
  }

  // Get category
  const category = product.categories?.[0]
  const categoryName = category && typeof category === 'object' ? category.title : 'Shop'

  const productJsonLd = {
    name: product.title,
    '@context': 'https://schema.org',
    '@type': 'Product',
    description: product.description,
    image: metaImage?.url,
    offers: {
      '@type': 'AggregateOffer',
      availability: hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      price: price,
      priceCurrency: 'usd',
    },
  }

  const relatedProducts =
    product.relatedProducts?.filter((relatedProduct) => typeof relatedProduct === 'object') ?? []

  return (
    <React.Fragment>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd),
        }}
        type="application/ld+json"
      />

      <div className="bg-background">
        <div className="container py-8 lg:py-12">
          {/* Woodmart-style Breadcrumb */}
          <nav className="flex flex-wrap text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-8 font-semibold">
            <Link className="hover:text-primary transition-colors" href="/">
              Home
            </Link>
            <span className="mx-3">/</span>
            <Link className="hover:text-primary transition-colors" href="/shop">
              {categoryName}
            </Link>
            <span className="mx-3">/</span>
            <span className="text-foreground">{product.title}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Gallery Section */}
            <div className="w-full">
              <Suspense
                fallback={
                  <div className="aspect-[4/5] w-full bg-neutral-100 dark:bg-neutral-900 animate-pulse" />
                }
              >
                {Boolean(gallery?.length) && (
                  <Gallery gallery={gallery} />
                )}
              </Suspense>
            </div>

            {/* Description Section */}
            <div className="w-full flex flex-col">
              <ProductDescription product={product} />
            </div>
          </div>
        </div>
      </div>

      <FeatureHighlights />

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : null}

      {relatedProducts.length ? (
        <RelatedProducts products={relatedProducts as Product[]} />
      ) : null}
    </React.Fragment>
  )
}

function RelatedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null

  return (
    <div className="py-16 lg:py-20 border-t border-border/40 bg-background">
      <div className="container">
        {/* Woodmart-style Section Heading */}
        <div className="text-center mb-12">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-2">
            See Our Collection
          </p>
          <h2 className="text-3xl font-bold tracking-tight">Related Products</h2>
          <div className="w-12 h-1 bg-primary mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {products.map((product) => (
            <ProductGridItem key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  )
}

const queryProductBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'products',
    depth: 3,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [
        {
          slug: {
            equals: slug,
          },
        },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
  })

  const product = result.docs?.[0] || null

  if (product && product.enableVariants) {
    // Explicitly fetch all variants since join fields are limited to 10 populated docs by default
    const allVariants = await payload.find({
      collection: 'variants',
      where: {
        product: { equals: product.id },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      },
      limit: 100,
      depth: 1, // depth 1 ensures variant options are populated
    })
    
    product.variants = {
      docs: allVariants.docs as any,
      hasNextPage: false,
      hasPrevPage: false,
      limit: 100,
      nextPage: null,
      page: 1,
      pagingCounter: 1,
      prevPage: null,
      totalDocs: allVariants.docs.length,
      totalPages: 1,
    }
  }

  return product
}
