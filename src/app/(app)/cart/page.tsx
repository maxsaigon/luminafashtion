import type { Metadata } from 'next'

import { CartPageContent } from '@/components/Cart/CartPageContent'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

export default function CartPage() {
    return (
        <div className="container py-8 md:py-12 min-h-[70vh]">
            {/* Breadcrumbs */}
            <nav className="mb-6 md:mb-8 flex items-center gap-2 text-sm text-muted-foreground">
                <Link className="hover:text-primary transition-colors" href="/">
                    Home
                </Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="font-medium text-foreground">Shopping Cart</span>
            </nav>

            <h1 className="mb-8 md:mb-10 text-3xl md:text-4xl font-black text-foreground font-[family-name:var(--font-heading)]">
                Shopping Cart
            </h1>

            <CartPageContent />
        </div>
    )
}

export const metadata: Metadata = {
    title: 'Shopping Cart',
    description: 'Review your cart and proceed to checkout.',
    openGraph: mergeOpenGraph({
        title: 'Shopping Cart',
        url: '/cart',
    }),
}
