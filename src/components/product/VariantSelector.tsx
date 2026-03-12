'use client'

import type { Product } from '@/payload-types'
import { SizeChart } from './SizeChart'

import { createUrl } from '@/utilities/createUrl'
import clsx from 'clsx'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

export function VariantSelector({ product }: { product: Product }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const variants = product.variants?.docs
  const variantTypes = product.variantTypes
  const hasVariants = Boolean(product.enableVariants && variants?.length && variantTypes?.length)

  if (!hasVariants) {
    return null
  }

  return variantTypes?.map((type) => {
    if (!type || typeof type !== 'object') {
      return <></>
    }

    const options = type.options?.docs

    if (!options || !Array.isArray(options) || !options.length) {
      return <></>
    }

    return (
      <div key={type.id}>
        <div className="flex items-center justify-between mb-3">
          <label className="text-[11px] font-bold uppercase tracking-[0.15em]">
            {type.label}
            {searchParams.has(type.name) && (
              <>
                <span className="mx-1.5">:</span>
                <span className="text-muted-foreground font-semibold">
                  {(() => {
                    const opt = options.find((opt) => typeof opt === 'object' && String(opt.id) === searchParams.get(type.name))
                    return opt && typeof opt === 'object' ? opt.label : null
                  })()}
                </span>
              </>
            )}
          </label>
          {type.name === 'size' && (
            <SizeChart />
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          {options?.map((option) => {
            if (!option || typeof option !== 'object') {
              return <></>
            }

            const optionID = option.id
            const optionKeyLowerCase = type.name

            const optionSearchParams = new URLSearchParams(searchParams.toString())
            optionSearchParams.delete('variant')
            optionSearchParams.delete('image')
            optionSearchParams.set(optionKeyLowerCase, String(optionID))

            const currentOptions = Array.from(optionSearchParams.values())

            let isAvailableForSale = true

            if (variants) {
              const matchingVariant = variants
                .filter((variant) => typeof variant === 'object')
                .find((variant) => {
                  if (!variant.options || !Array.isArray(variant.options)) return false

                  return variant.options.every((variantOption) => {
                    if (typeof variantOption !== 'object')
                      return currentOptions.includes(String(variantOption))

                    return currentOptions.includes(String(variantOption.id))
                  })
                })

              if (matchingVariant) {
                optionSearchParams.set('variant', String(matchingVariant.id))
                isAvailableForSale = true
              }
            }

            const optionUrl = createUrl(pathname, optionSearchParams)

            const isActive =
              Boolean(isAvailableForSale) &&
              searchParams.get(optionKeyLowerCase) === String(optionID)

            const isColor = type.name.toLowerCase() === 'color'

            return (
              <button
                className={clsx(
                  isColor
                    ? 'w-8 h-8 rounded-full transition-all duration-200'
                    : 'px-5 py-2 text-[11px] font-bold uppercase tracking-wider border-2 transition-all duration-200',

                  isColor
                    ? isActive
                      ? 'border-2 border-primary ring-2 ring-white dark:ring-zinc-900'
                      : 'border border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600'
                    : isActive
                      ? 'border-primary bg-white dark:bg-neutral-800 text-foreground'
                      : 'border-border text-muted-foreground hover:border-neutral-400 dark:hover:border-neutral-500',

                  !isAvailableForSale && 'opacity-40 cursor-not-allowed',
                  !isAvailableForSale && !isColor && 'line-through'
                )}
                style={isColor ? { backgroundColor: option.value } : {}}
                disabled={!isAvailableForSale}
                key={option.id}
                onClick={() => {
                  router.replace(`${optionUrl}`, {
                    scroll: false,
                  })
                }}
                title={`${option.label} ${!isAvailableForSale ? ' (Out of Stock)' : ''}`}
              >
                {!isColor && option.label}
              </button>
            )
          })}
        </div>
      </div>
    )
  })
}
