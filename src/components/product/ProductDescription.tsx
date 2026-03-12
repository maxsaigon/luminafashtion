'use client'
import type { Product, Variant } from '@/payload-types'

import { AddToCart } from '@/components/Cart/AddToCart'
import { Price } from '@/components/Price'
import { RichText } from '@/components/RichText'
import { Suspense } from 'react'

import { StockIndicator } from '@/components/product/StockIndicator'
import { useCurrency } from '@payloadcms/plugin-ecommerce/client/react'
import { Heart, Star } from 'lucide-react'
import { VariantSelector } from './VariantSelector'

import { useSearchParams } from 'next/navigation'

export function ProductPrice({ product }: { product: Product }) {
  const searchParams = useSearchParams()
  const { currency } = useCurrency()
  const hasVariants = product.enableVariants && Boolean(product.variants?.docs?.length)
  const variantId = searchParams.get('variant')
  const priceField = 'priceIn' + currency.code

  if (hasVariants && variantId) {
    const selectedVariant = product.variants?.docs?.find((v) => typeof v === 'object' && String(v.id) === variantId) as Variant | undefined
    if (selectedVariant && typeof selectedVariant[priceField as keyof Variant] === 'number') {
      return <Price amount={selectedVariant[priceField as keyof Variant] as number} />
    }
  }

  let amount = 0
  let lowestAmount = 0
  let highestAmount = 0

  if (hasVariants) {
    const variantsOrderedByPrice = product.variants?.docs
      ?.filter((variant) => typeof variant === 'object' && typeof variant[priceField as keyof Variant] === 'number')
      .map((variant) => (typeof variant === 'object' ? variant[priceField as keyof Variant] : 0))
      .sort((a, b) => (a as number) - (b as number))

    if (variantsOrderedByPrice && variantsOrderedByPrice.length > 0) {
      const lowestVariant = variantsOrderedByPrice[0] as number
      const highestVariant = variantsOrderedByPrice[variantsOrderedByPrice.length - 1] as number

      if (lowestVariant && highestVariant) {
        lowestAmount = lowestVariant
        highestAmount = highestVariant
      }
    }
    return <Price highestAmount={highestAmount} lowestAmount={lowestAmount} />
  } else if (product[priceField] && typeof product[priceField] === 'number') {
    amount = product[priceField]
    return <Price amount={amount} />
  }

  return null
}

export function ProductDescription({ product }: { product: Product }) {
  const hasVariants = product.enableVariants && Boolean(product.variants?.docs?.length)

  // Get category name
  const category = product.categories?.[0]
  const categoryName = category && typeof category === 'object' ? category.title : undefined

  return (
    <div className="flex flex-col w-full">
      {/* Product Title */}
      <h1 className="text-3xl lg:text-4xl font-bold mb-4 tracking-tight text-foreground font-heading">
        {product.title}
      </h1>

      {/* Star Rating */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex text-amber-400">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-4 h-4" fill={i < 4 ? 'currentColor' : 'none'} />
          ))}
        </div>
        <span className="text-[11px] text-muted-foreground uppercase tracking-[0.15em] font-semibold">
          (2 customer reviews)
        </span>
      </div>

      {/* Price */}
      <div className="text-2xl font-bold text-primary mb-8">
        <Suspense fallback={<div className="h-8 w-32 animate-pulse bg-neutral-200 dark:bg-neutral-800" />}>
          <ProductPrice product={product} />
        </Suspense>
      </div>

      {/* Description */}
      {product.description && (
        <div className="text-muted-foreground mb-8 leading-relaxed">
          <RichText data={product.description} enableGutter={false} />
        </div>
      )}

      {/* Variants & Actions */}
      <div className="space-y-6 mb-8">
        {hasVariants && (
          <Suspense fallback={<div className="h-20 animate-pulse bg-neutral-100 dark:bg-neutral-800" />}>
            <VariantSelector product={product} />
          </Suspense>
        )}
      </div>

      {/* Add to Cart Section */}
      <div className="flex flex-wrap gap-4 pt-6 border-t border-border/50">
        <div className="flex-1 min-w-0">
          <Suspense fallback={<div className="w-full h-12 animate-pulse bg-neutral-200 dark:bg-neutral-800" />}>
            <AddToCart product={product} />
          </Suspense>
        </div>
        <button className="p-4 border border-border/50 hover:text-red-500 hover:border-red-200 transition-all duration-300">
          <Heart className="w-5 h-5" />
        </button>
      </div>

      {/* SKU / Category / Tags Metadata */}
      <div className="mt-8 pt-8 border-t border-border/50 space-y-3">
        {product.slug && (
          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
            SKU: <span className="text-foreground">{product.slug.toUpperCase()}</span>
          </p>
        )}
        {categoryName && (
          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-muted-foreground">
            Category:{' '}
            <span className="text-foreground hover:text-primary transition-colors cursor-pointer">
              {categoryName}
            </span>
          </p>
        )}
      </div>

      {/* Availability */}
      <div className="mt-4">
        <Suspense fallback={<div className="w-20 h-5 animate-pulse bg-neutral-200 dark:bg-neutral-800 rounded-full" />}>
          <StockIndicator product={product} />
        </Suspense>
      </div>
    </div>
  )
}
