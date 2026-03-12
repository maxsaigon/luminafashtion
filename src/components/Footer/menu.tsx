import type { Navigation } from '@/payload-types'

import Link from 'next/link'

interface Props {
  menu: Navigation['footerMenu']
}

export function FooterMenu({ menu }: Props) {
  if (!menu?.length) return null

  return (
    <nav>
      <ul className="flex flex-col gap-2.5">
        {menu.map((item) => {
          return (
            <li key={item.id}>
              <Link
                href={item.link}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 no-underline"
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
