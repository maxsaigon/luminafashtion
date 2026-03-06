'use client'

import type { Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { useSearchParams } from 'next/navigation'
import React, { useEffect } from 'react'

import { Carousel, CarouselApi, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { cn } from '@/utilities/cn'
import { DefaultDocumentIDType } from 'payload'

type Props = {
  gallery: NonNullable<Product['gallery']>
}

export const Gallery: React.FC<Props> = ({ gallery }) => {
  const searchParams = useSearchParams()
  const [current, setCurrent] = React.useState(0)
  const [api, setApi] = React.useState<CarouselApi>()

  useEffect(() => {
    if (!api) {
      return
    }
  }, [api])

  useEffect(() => {
    const values = Array.from(searchParams.values())

    if (values && api) {
      const index = gallery.findIndex((item) => {
        if (!item.variantOption) return false

        let variantID: DefaultDocumentIDType

        if (typeof item.variantOption === 'object') {
          variantID = item.variantOption.id
        } else variantID = item.variantOption

        return Boolean(values.find((value) => value === String(variantID)))
      })
      if (index !== -1) {
        setCurrent(index)
        api.scrollTo(index, true)
      }
    }
  }, [searchParams, api, gallery])

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image */}
      <div className="relative bg-neutral-100 dark:bg-neutral-800 overflow-hidden group">
        <div className="absolute top-4 left-4 z-10">
          <span className="bg-primary text-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em]">
            New
          </span>
        </div>

        <Media
          resource={gallery[current].image}
          className="w-full aspect-[4/5]"
          imgClassName="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      {/* Thumbnail Strip */}
      <Carousel setApi={setApi} className="w-full" opts={{ align: 'start', loop: false }}>
        <CarouselContent>
          {gallery.map((item, i) => {
            if (typeof item.image !== 'object') return null

            return (
              <CarouselItem
                className="basis-1/4"
                key={`${item.image.id}-${i}`}
                onClick={() => setCurrent(i)}
              >
                <div
                  className={cn(
                    'aspect-[4/5] bg-neutral-100 dark:bg-neutral-800 border-2 cursor-pointer overflow-hidden transition-all duration-200',
                    i === current
                      ? 'border-primary'
                      : 'border-transparent hover:border-neutral-300 dark:hover:border-neutral-600',
                  )}
                >
                  <Media
                    resource={item.image}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover"
                  />
                </div>
              </CarouselItem>
            )
          })}
        </CarouselContent>
      </Carousel>
    </div>
  )
}
