'use client'

import type { Navigation } from '@/payload-types'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useAuth } from '@/providers/Auth'
import { cn } from '@/utilities/cn'
import { MenuIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Props {
  menu: Navigation['headerMenu']
  isTransparent?: boolean
  storeName?: string | null
}

export function MobileMenu({ menu, isTransparent = false, storeName }: Props) {
  const { user } = useAuth()

  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)

  const closeMobileMenu = () => setIsOpen(false)

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setIsOpen(false)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [isOpen])

  useEffect(() => {
    setIsOpen(false)
  }, [pathname, searchParams])

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger
        className={cn(
          'relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300',
          isTransparent
            ? 'text-white hover:bg-white/10'
            : 'text-foreground hover:bg-accent border border-border/50',
        )}
      >
        <MenuIcon className="h-5 w-5" />
      </SheetTrigger>

      <SheetContent side="left" className="px-4 w-[300px]">
        <SheetHeader className="px-0 pt-4 pb-0">
          <SheetTitle className="text-xl font-bold tracking-tight font-[family-name:var(--font-heading)]">
            {storeName || 'LUMINA'}
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Trending fashion, curated for you
          </SheetDescription>
        </SheetHeader>

        <div className="py-6">
          {menu?.length ? (
            <ul className="flex w-full flex-col gap-1">
              {menu.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.link}
                    className="block px-3 py-2.5 rounded-lg text-base font-medium hover:bg-accent transition-colors duration-200"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="border-t border-border/50 pt-6">
          {user ? (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                My Account
              </h2>
              <ul className="flex flex-col gap-1">
                <li>
                  <Link
                    href="/orders"
                    className="block px-3 py-2.5 rounded-lg hover:bg-accent transition-colors duration-200"
                  >
                    Orders
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account/addresses"
                    className="block px-3 py-2.5 rounded-lg hover:bg-accent transition-colors duration-200"
                  >
                    Addresses
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account"
                    className="block px-3 py-2.5 rounded-lg hover:bg-accent transition-colors duration-200"
                  >
                    Manage account
                  </Link>
                </li>
                <li className="mt-4">
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/logout">Log out</Link>
                  </Button>
                </li>
              </ul>
            </div>
          ) : (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                Account
              </h2>
              <div className="flex flex-col gap-3">
                <Button asChild variant="outline" className="w-full">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button asChild className="w-full">
                  <Link href="/create-account">Create an account</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
