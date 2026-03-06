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

export function ProductDescription({ product }: { product: Product }) {
  const { currency } = useCurrency()
  let amount = 0,
    lowestAmount = 0,
    highestAmount = 0
  const priceField = `priceIn${currency.code}` as keyof Product
  const hasVariants = product.enableVariants && Boolean(product.variants?.docs?.length)

  if (hasVariants) {
    const priceField = `priceIn${currency.code}` as keyof Variant
    const variantsOrderedByPrice = product.variants?.docs
      ?.filter((variant) => variant && typeof variant === 'object')
      .sort((a, b) => {
        if (
          typeof a === 'object' &&
          typeof b === 'object' &&
          priceField in a &&
          priceField in b &&
          typeof a[priceField] === 'number' &&
          typeof b[priceField] === 'number'
        ) {
          return a[priceField] - b[priceField]
        }

        return 0
      }) as Variant[]

    const lowestVariant = variantsOrderedByPrice[0][priceField]
    const highestVariant = variantsOrderedByPrice[variantsOrderedByPrice.length - 1][priceField]
    if (
      variantsOrderedByPrice &&
      typeof lowestVariant === 'number' &&
      typeof highestVariant === 'number'
    ) {
      lowestAmount = lowestVariant
      highestAmount = highestVariant
    }
  } else if (product[priceField] && typeof product[priceField] === 'number') {
    amount = product[priceField]
  }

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
        {hasVariants ? (
          <Price highestAmount={highestAmount} lowestAmount={lowestAmount} />
        ) : (
          <Price amount={amount} />
        )}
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
