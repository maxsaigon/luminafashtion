import type { Navigation, StoreSetting } from '@/payload-types'

import { LogoIcon } from '@/components/icons/logo'
import { ThemeSelector } from '@/providers/Theme/ThemeSelector'
import { getCachedGlobal } from '@/utilities/getGlobals'
import Link from 'next/link'
import { Suspense } from 'react'
import { FooterMenu } from './menu'

const { COMPANY_NAME, SITE_NAME } = process.env

export async function Footer() {
  const navigation: Navigation = await getCachedGlobal('navigation', 1)()
  const settings: StoreSetting = await getCachedGlobal('store-settings', 1)()
  const menu = navigation.footerMenu || []
  const currentYear = new Date().getFullYear()
  const copyrightDate = 2023 + (currentYear > 2023 ? `-${currentYear}` : '')
  const copyrightName = COMPANY_NAME || SITE_NAME || settings.storeName || 'Lumina Fashion'

  return (
    <footer className="w-full mt-auto">
      {/* Features Strip */}
      <section className="bg-foreground text-background">
        <div className="container py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            <div className="flex flex-col items-center md:items-start text-center md:text-left group">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl md:text-4xl font-black text-primary opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                  01.
                </span>
                <h3 className="text-lg font-bold uppercase tracking-wider">
                  Free Shipping
                </h3>
              </div>
              <p className="text-background/60 text-sm leading-relaxed max-w-xs">
                Enjoy free worldwide shipping on all orders over $50. Fast, reliable delivery right to your doorstep.
              </p>
            </div>

            <div className="flex flex-col items-center md:items-start text-center md:text-left group">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl md:text-4xl font-black text-primary opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                  02.
                </span>
                <h3 className="text-lg font-bold uppercase tracking-wider">
                  Premium Quality
                </h3>
              </div>
              <p className="text-background/60 text-sm leading-relaxed max-w-xs">
                Every piece is printed on heavyweight cotton with eco-friendly inks. Built to last, designed to impress.
              </p>
            </div>

            <div className="flex flex-col items-center md:items-start text-center md:text-left group">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl md:text-4xl font-black text-primary opacity-80 group-hover:opacity-100 transition-opacity duration-300">
                  03.
                </span>
                <h3 className="text-lg font-bold uppercase tracking-wider">
                  Easy Returns
                </h3>
              </div>
              <p className="text-background/60 text-sm leading-relaxed max-w-xs">
                Not satisfied? Return within 30 days for a full refund. No questions asked, hassle-free process.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Footer Content */}
      <section className="bg-card border-t border-border/30">
        <div className="container py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
            {/* Brand Column */}
            <div className="md:col-span-4">
              <Link className="flex items-center gap-2.5 mb-4 group" href="/">
                <LogoIcon className="w-12 h-12 md:w-14 md:h-14 transition-transform duration-300 group-hover:scale-105" useBottomLogo={true} />
                <span className="text-xl font-bold tracking-tight font-[family-name:var(--font-heading)]">
                  {settings.storeName || 'LUMINA'}
                </span>
              </Link>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mb-6">
                Premium fashion destination with contemporary style and quality craftsmanship.
                Every piece is curated to elevate your wardrobe.
              </p>
              {/* Social Links */}
              <div className="flex items-center gap-3">
                <a
                  href="#"
                  className="w-9 h-9 rounded-full bg-foreground/5 hover:bg-foreground/10 flex items-center justify-center transition-all duration-300 hover:scale-110"
                  aria-label="Instagram"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </a>
                <a
                  href="#"
                  className="w-9 h-9 rounded-full bg-foreground/5 hover:bg-foreground/10 flex items-center justify-center transition-all duration-300 hover:scale-110"
                  aria-label="Twitter"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a
                  href="#"
                  className="w-9 h-9 rounded-full bg-foreground/5 hover:bg-foreground/10 flex items-center justify-center transition-all duration-300 hover:scale-110"
                  aria-label="TikTok"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="md:col-span-2">
              <h4 className="text-sm font-bold uppercase tracking-wider mb-4">
                Shop
              </h4>
              <ul className="flex flex-col gap-2.5">
                <li>
                  <Link href="/shop" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/collections/new" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link href="/collections/bestsellers" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
                    Best Sellers
                  </Link>
                </li>
                <li>
                  <Link href="/collections/sale" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
                    Sale
                  </Link>
                </li>
              </ul>
            </div>

            {/* CMS Navigation Links */}
            <div className="md:col-span-2">
              <h4 className="text-sm font-bold uppercase tracking-wider mb-4">
                Help
              </h4>
              <Suspense fallback={null}>
                <FooterMenu menu={menu} />
              </Suspense>
              <ul className="flex flex-col gap-2.5 mt-2.5">
                <li>
                  <Link href="/orders" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
                    Track Order
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Newsletter + Theme */}
            <div className="md:col-span-4">
              <h4 className="text-sm font-bold uppercase tracking-wider mb-4">
                Stay in the loop
              </h4>
              <p className="text-sm text-muted-foreground mb-4">
                Subscribe for exclusive drops, style tips, and 15% off your first order.
              </p>
              <form className="flex gap-2 mb-6">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/50 transition-all duration-200"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-foreground text-background rounded-lg text-sm font-semibold hover:opacity-90 transition-all duration-200 whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Theme:</span>
                <ThemeSelector />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Copyright Bar */}
      <section className="bg-foreground text-background/60">
        <div className="container py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <p>
            &copy; {copyrightDate} {copyrightName}
            {copyrightName.length && !copyrightName.endsWith('.') ? '.' : ''} All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-background transition-colors duration-200">
              Privacy Policy
            </Link>
            <span className="opacity-30">|</span>
            <Link href="/terms" className="hover:text-background transition-colors duration-200">
              Terms of Service
            </Link>
            <span className="opacity-30">|</span>
            <span>Lumina Fashion ✨</span>
          </div>
        </div>
      </section>
    </footer>
  )
}
