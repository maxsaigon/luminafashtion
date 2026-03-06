import { cn } from '@/utilities/cn'
import React from 'react'

import { ProductGridItem } from '@/components/ProductGridItem'
import type { Product } from '@/payload-types'

export type Props = {
  posts: Product[]
}

export const CollectionArchive: React.FC<Props> = (props) => {
  const { posts } = props

  if (!posts || posts.length === 0) return null

  return (
    <div className={cn('container px-4 lg:px-8')}>
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-8">
        {posts?.map((result, index) => {
          if (typeof result === 'object' && result !== null) {
            return (
              <div key={index} className="w-full">
                <ProductGridItem product={result} />
              </div>
            )
          }
          return null
        })}
      </div>
    </div>
  )
}
