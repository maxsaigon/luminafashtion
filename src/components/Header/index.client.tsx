'use client'
import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import { CMSLink } from '@/components/Link'
import Link from 'next/link'
import { Suspense, useEffect, useState } from 'react'

import type { Navigation, StoreSetting } from '@/payload-types'
import { MobileMenu } from './MobileMenu'

import { LogoIcon } from '@/components/icons/logo'
import { cn } from '@/utilities/cn'
import { SearchIcon, UserIcon } from 'lucide-react'
import { usePathname } from 'next/navigation'

type Props = {
  navigation: Navigation
  settings: StoreSetting
}

export function HeaderClient({ navigation, settings }: Props) {
  const menu = navigation.headerMenu || []
  const pathname = usePathname()
  const isHome = pathname === '/'

  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!isHome) return

    const handleScroll = () => {
      setScrolled(window.scrollY > 80)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isHome])

  const isTransparent = isHome && !scrolled

  return (
    <header
      className={cn(
        'w-full z-50 transition-all duration-500 ease-out',
        isHome ? 'fixed top-0 left-0 right-0' : 'relative',
        isTransparent
          ? 'bg-transparent'
          : 'bg-background/95 backdrop-blur-md border-b border-border/50 shadow-sm',
      )}
    >
      <nav className="container flex items-center justify-between h-16 md:h-20">
        {/* Left: Mobile Menu + Logo */}
        <div className="flex items-center gap-3">
          <div className="block md:hidden">
            <Suspense fallback={null}>
              <MobileMenu menu={menu} isTransparent={isTransparent} storeName={settings.storeName} />
            </Suspense>
          </div>
          <Link
            className="flex items-center gap-2.5 group"
            href="/"
          >
            <LogoIcon
              className={cn(
                'w-10 h-10 md:w-12 md:h-12 transition-transform duration-300 group-hover:scale-105',
              )}
              useBottomLogo={isTransparent}
            />
            <span
              className={cn(
                'text-lg font-bold tracking-tight hidden sm:inline transition-colors duration-300 font-[family-name:var(--font-heading)]',
                isTransparent ? 'text-white' : 'text-foreground',
              )}
            >
              {settings.storeName || 'LUMINA'}
            </span>
          </Link>
        </div>

        {/* Center: Navigation */}
        {menu.length > 0 && (
          <ul className="hidden md:flex items-center gap-1">
            {menu.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.link}
                  className={cn(
                    'relative px-4 py-2 text-sm font-medium tracking-wide uppercase transition-all duration-300 rounded-full',
                    isTransparent
                      ? 'text-white/90 hover:text-white hover:bg-white/10'
                      : 'text-foreground/70 hover:text-foreground hover:bg-accent',
                    item.link &&
                    item.link !== '/' &&
                    pathname.includes(item.link) &&
                    (isTransparent
                      ? 'text-white bg-white/15'
                      : 'text-foreground bg-accent'),
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/search"
            className={cn(
              'p-2 rounded-full transition-all duration-300',
              isTransparent
                ? 'text-white/80 hover:text-white hover:bg-white/10'
                : 'text-foreground/60 hover:text-foreground hover:bg-accent',
            )}
          >
            <SearchIcon className="w-5 h-5" />
          </Link>
          <Link
            href="/account"
            className={cn(
              'p-2 rounded-full transition-all duration-300 hidden sm:flex',
              isTransparent
                ? 'text-white/80 hover:text-white hover:bg-white/10'
                : 'text-foreground/60 hover:text-foreground hover:bg-accent',
            )}
          >
            <UserIcon className="w-5 h-5" />
          </Link>
          <div
            className={cn(
              'transition-colors duration-300',
              isTransparent ? '[&_*]:!text-white' : '',
            )}
          >
            <Suspense fallback={<OpenCartButton />}>
              <Cart />
            </Suspense>
          </div>
        </div>
      </nav>
    </header>
  )
}
