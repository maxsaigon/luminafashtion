import clsx from 'clsx'
import React from 'react'

export function LogoIcon(props: React.ComponentProps<'div'> & { useBottomLogo?: boolean }) {
  const { useBottomLogo, className, ...rest } = props

  return (
    <div {...(rest as any)} className={clsx('relative flex items-center justify-center', className)}>
      {/* Text-based logo matching the Lumina brand style guide */}
      <div className="flex items-center gap-0.5 select-none">
        <span
          className={clsx(
            'font-[var(--font-heading)] text-2xl md:text-3xl font-bold leading-none',
            useBottomLogo ? 'text-primary' : 'text-primary',
          )}
        >
          L
        </span>
      </div>
    </div>
  )
}
