import { Categories } from '@/components/layout/search/Categories'
import { FilterList } from '@/components/layout/search/filter'
import { Search } from '@/components/Search'
import { sorting } from '@/lib/constants'
import React, { Suspense } from 'react'

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <div className="bg-background pt-10 pb-20">
        <div className="container">
          {/* Woodmart-style Section Heading */}
          <div className="text-center mb-12 lg:mb-16">
            <p className="text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase mb-3">
              See Our Collection
            </p>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-4 uppercase">
              Collections
            </h1>
            <div className="w-16 h-[2px] bg-primary mx-auto mb-6" />
            <p className="text-muted-foreground text-sm max-w-xl mx-auto">
              Discover trending designs curated from the world&apos;s best independent creators.
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-md mx-auto mb-12">
            <Search className="" />
          </div>

          <div className="flex flex-col lg:flex-row items-start justify-between gap-10 lg:gap-14">
            {/* Sidebar */}
            <div className="w-full flex-none flex flex-col gap-8 lg:basis-1/4 lg:sticky lg:top-24">
              <div className="p-6 bg-neutral-50 dark:bg-neutral-900/50 rounded-none border border-border/50 flex flex-col gap-8">
                <Categories />
                <hr className="border-border/50" />
                <FilterList list={sorting} title="Sort by" />
              </div>
            </div>

            {/* Main Product Grid Area */}
            <div className="min-h-screen w-full lg:basis-3/4">
              {children}
            </div>
          </div>
        </div>
      </div>
    </Suspense>
  )
}
