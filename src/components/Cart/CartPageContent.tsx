'use client'

import { Price } from '@/components/Price'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import Image from 'next/image'
import Link from 'next/link'
import React, { useMemo } from 'react'

import { DeleteItemButton } from '@/components/Cart/DeleteItemButton'
import { EditItemQuantityButton } from '@/components/Cart/EditItemQuantityButton'
import { Button } from '@/components/ui/button'
import type { Product, VariantOption } from '@/payload-types'
import { Lock, RotateCcw, ShoppingCart, Truck } from 'lucide-react'

export function CartPageContent() {
    const { cart } = useCart()

    const totalQuantity = useMemo(() => {
        if (!cart || !cart.items || !cart.items.length) return 0
        return cart.items.reduce((quantity, item) => (item.quantity || 0) + quantity, 0)
    }, [cart])

    if (!cart || cart?.items?.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-6">
                    <ShoppingCart className="w-10 h-10 text-muted-foreground" />
                </div>
                <h2 className="text-3xl font-bold font-[family-name:var(--font-heading)] mb-3">
                    Your cart is empty
                </h2>
                <p className="text-muted-foreground text-lg mb-8 max-w-md">
                    Looks like you haven&apos;t added anything to your cart yet.
                    Browse our collection and find something you love!
                </p>
                <Button asChild size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 rounded-xl px-8 py-6 text-base font-bold uppercase tracking-wider">
                    <Link href="/shop">Continue Shopping</Link>
                </Button>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-12 lg:flex-row">
            {/* Cart Items Table */}
            <div className="flex-1">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                        <thead>
                            <tr className="border-b border-border text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                <th className="pb-4 pr-4">Product</th>
                                <th className="pb-4 px-4 text-center hidden sm:table-cell">Price</th>
                                <th className="pb-4 px-4 text-center">Quantity</th>
                                <th className="pb-4 pl-4 text-right">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                            {cart?.items?.map((item, i) => {
                                const product = item.product
                                const variant = item.variant

                                if (typeof product !== 'object' || !item || !product || !product.slug)
                                    return <React.Fragment key={i} />

                                const metaImage =
                                    product.meta?.image && typeof product.meta?.image === 'object'
                                        ? product.meta.image
                                        : undefined

                                const firstGalleryImage =
                                    typeof product.gallery?.[0]?.image === 'object'
                                        ? product.gallery?.[0]?.image
                                        : undefined

                                let image = firstGalleryImage || metaImage
                                let price = product.priceInUSD

                                const isVariant = Boolean(variant) && typeof variant === 'object'

                                if (isVariant) {
                                    price = variant?.priceInUSD

                                    const imageVariant = product.gallery?.find(
                                        (item: NonNullable<Product['gallery']>[number]) => {
                                            if (!item.variantOption) return false
                                            const variantOptionID =
                                                typeof item.variantOption === 'object'
                                                    ? item.variantOption.id
                                                    : item.variantOption

                                            const hasMatch = variant?.options?.some(
                                                (option: string | VariantOption) => {
                                                    if (typeof option === 'object') return option.id === variantOptionID
                                                    else return option === variantOptionID
                                                },
                                            )

                                            return hasMatch
                                        },
                                    )

                                    if (imageVariant && typeof imageVariant.image === 'object') {
                                        image = imageVariant.image
                                    }
                                }

                                const itemSubtotal = typeof price === 'number' ? price * (item.quantity || 1) : 0

                                return (
                                    <tr key={i} className="group">
                                        <td className="py-6 pr-4">
                                            <div className="flex items-center gap-4 md:gap-6">
                                                <div className="flex-shrink-0">
                                                    <DeleteItemButton item={item} />
                                                </div>
                                                <Link
                                                    href={`/products/${product?.slug}`}
                                                    className="flex items-center gap-4"
                                                >
                                                    <div className="h-20 w-16 md:h-24 md:w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
                                                        {image?.url && (
                                                            <Image
                                                                alt={image?.alt || product?.title || ''}
                                                                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                                height={120}
                                                                src={image.url}
                                                                width={100}
                                                            />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">
                                                            {product?.title}
                                                        </h3>
                                                        {isVariant && variant ? (
                                                            <p className="text-sm text-muted-foreground capitalize mt-1">
                                                                {variant.options
                                                                    ?.map((option: string | VariantOption) => {
                                                                        if (typeof option === 'object') return option.label
                                                                        return null
                                                                    })
                                                                    .filter(Boolean)
                                                                    .join(' • ')}
                                                            </p>
                                                        ) : null}
                                                    </div>
                                                </Link>
                                            </div>
                                        </td>
                                        <td className="px-4 py-6 text-center font-medium hidden sm:table-cell">
                                            {typeof price === 'number' && <Price amount={price} />}
                                        </td>
                                        <td className="px-4 py-6">
                                            <div className="mx-auto flex w-28 md:w-32 items-center justify-between rounded-full border border-border px-2 py-1">
                                                <EditItemQuantityButton item={item} type="minus" />
                                                <span className="font-semibold text-sm">{item.quantity}</span>
                                                <EditItemQuantityButton item={item} type="plus" />
                                            </div>
                                        </td>
                                        <td className="py-6 pl-4 text-right font-bold text-primary">
                                            {typeof price === 'number' && (
                                                <Price amount={itemSubtotal} />
                                            )}
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Coupon Area */}
                <div className="mt-10 flex flex-wrap items-center justify-between gap-4 md:gap-6 rounded-xl bg-muted/50 p-4 md:p-6">
                    <div className="flex flex-1 min-w-[250px] items-center gap-3 md:gap-4">
                        <input
                            className="flex-1 rounded-lg border border-border bg-background px-4 md:px-6 py-3 text-sm focus:ring-2 focus:ring-primary/50 focus:outline-none transition-all"
                            placeholder="Coupon code"
                            type="text"
                        />
                        <button className="rounded-lg bg-foreground px-4 md:px-8 py-3 text-sm font-bold text-background uppercase tracking-wider hover:bg-primary hover:text-primary-foreground transition-colors whitespace-nowrap">
                            Apply
                        </button>
                    </div>
                    <Link
                        href="/shop"
                        className="text-sm font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
                    >
                        Continue Shopping
                    </Link>
                </div>
            </div>

            {/* Cart Totals Sidebar */}
            <aside className="w-full lg:w-[400px]">
                <div className="rounded-2xl border-2 border-primary/10 bg-card p-6 md:p-8 shadow-sm sticky top-24">
                    <h2 className="mb-6 text-xl font-bold uppercase tracking-tight font-[family-name:var(--font-heading)]">
                        Cart Totals
                    </h2>
                    <div className="space-y-6">
                        <div className="flex items-center justify-between border-b border-border/50 pb-4">
                            <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                Subtotal
                            </span>
                            {typeof cart?.subtotal === 'number' && (
                                <Price amount={cart.subtotal} className="text-lg font-bold" />
                            )}
                        </div>

                        <div className="border-b border-border/50 pb-4">
                            <span className="mb-4 block text-sm font-medium text-muted-foreground uppercase tracking-wider">
                                Shipping
                            </span>
                            <div className="space-y-3">
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        defaultChecked
                                        className="text-primary focus:ring-primary h-4 w-4 rounded-full border-border"
                                        name="shipping"
                                        type="radio"
                                    />
                                    <span className="text-sm">
                                        Flat rate: <span className="font-bold text-primary">$15.00</span>
                                    </span>
                                </label>
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        className="text-primary focus:ring-primary h-4 w-4 rounded-full border-border"
                                        name="shipping"
                                        type="radio"
                                    />
                                    <span className="text-sm">Free shipping</span>
                                </label>
                                <label className="flex items-center gap-3 cursor-pointer">
                                    <input
                                        className="text-primary focus:ring-primary h-4 w-4 rounded-full border-border"
                                        name="shipping"
                                        type="radio"
                                    />
                                    <span className="text-sm">Local pickup</span>
                                </label>
                            </div>
                        </div>

                        <div className="flex items-center justify-between py-2">
                            <span className="text-lg font-bold uppercase tracking-tight">Total</span>
                            {typeof cart?.subtotal === 'number' && (
                                <Price
                                    amount={cart.subtotal + 15}
                                    className="text-3xl font-black text-primary"
                                />
                            )}
                        </div>

                        <Button
                            asChild
                            className="w-full rounded-xl bg-primary py-6 text-center text-sm font-black uppercase tracking-widest text-primary-foreground shadow-xl shadow-primary/20 hover:scale-[1.02] hover:bg-primary/90 transition-all"
                        >
                            <Link href="/checkout">Proceed to Checkout</Link>
                        </Button>

                        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                            <Lock className="w-3.5 h-3.5" />
                            Secure checkout with SSL encryption
                        </div>
                    </div>
                </div>

                {/* Extra Info */}
                <div className="mt-6 space-y-4 px-2 md:px-4">
                    <div className="flex items-start gap-4">
                        <Truck className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-bold">Fast Delivery</h4>
                            <p className="text-xs text-muted-foreground">
                                Free delivery for all orders over $300. Delivery in 2-4 days.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <RotateCcw className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        <div>
                            <h4 className="text-sm font-bold">90 Days Return</h4>
                            <p className="text-xs text-muted-foreground">
                                Return your items for free within 90 days. No questions asked.
                            </p>
                        </div>
                    </div>
                </div>
            </aside>
        </div>
    )
}
