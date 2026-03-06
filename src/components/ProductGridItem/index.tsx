import type { Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { Price } from '@/components/Price'
import { Heart, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

type Props = {
  product: Partial<Product>
}

export const ProductGridItem: React.FC<Props> = ({ product }) => {
  const { gallery, priceInUSD, title } = product

  let price = priceInUSD

  const variants = product.variants?.docs

  if (variants && variants.length > 0) {
    const variant = variants[0]
    if (
      variant &&
      typeof variant === 'object' &&
      variant?.priceInUSD &&
      typeof variant.priceInUSD === 'number'
    ) {
      price = variant.priceInUSD
    }
  }

  const image =
    gallery?.[0]?.image && typeof gallery[0]?.image !== 'string' ? gallery[0]?.image : false

  // Get category name
  const category = product.categories?.[0]
  const categoryName = category && typeof category === 'object' ? category.title : undefined

  return (
    <div className="group product-card">
      <Link
        className="block relative aspect-[4/5] overflow-hidden bg-neutral-100 dark:bg-neutral-800"
        href={`/products/${product.slug}`}
      >
        {image ? (
          <Media
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            resource={image}
            fill
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground bg-neutral-50 dark:bg-neutral-900">
            No Image
          </div>
        )}

        {/* Favorite Button */}
        <button className="absolute top-4 right-4 bg-white dark:bg-neutral-700 p-2 rounded-full shadow-sm hover:text-red-500 transition-colors z-10">
          <Heart className="w-4 h-4" />
        </button>

        {/* Quick Add Cart */}
        <div className="absolute bottom-4 left-4 z-10">
          <button className="bg-primary hover:bg-black text-white p-3 transition-colors duration-300 flex items-center justify-center shadow-md">
            <ShoppingCart className="w-5 h-5" />
          </button>
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
      </Link>

      <div className="mt-5 text-center">
        <Link href={`/products/${product.slug}`}>
          <h3 className="font-bold text-foreground group-hover:text-primary transition-colors duration-200 tracking-tight font-heading">
            {title}
          </h3>
        </Link>
        {categoryName && (
          <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-[0.15em] font-semibold">
            {categoryName}
          </p>
        )}
        {typeof price === 'number' && (
          <div className="mt-2 text-primary font-bold">
            <Price amount={price} />
          </div>
        )}
      </div>
    </div>
  )
}
