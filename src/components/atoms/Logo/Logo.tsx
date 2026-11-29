import type { MouseEvent } from 'react'

import { getAppHref, navigateTo } from '@/lib/navigation'
import { cn } from '@/lib/utils'

export interface LogoProps {
  ariaLabel: string
  descriptor: string
  href?: string
  iconSrc: string
  darkOutlineSrc?: string
  name: string
  className?: string
  tone?: 'dark' | 'light'
}

export function Logo({
  ariaLabel,
  descriptor,
  href = '/',
  iconSrc,
  darkOutlineSrc,
  name,
  className,
  tone = 'light',
}: LogoProps) {
  const isDark = tone === 'dark'
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      href !== '/' ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    event.preventDefault()
    navigateTo('/')
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }

  return (
    <a
      aria-label={ariaLabel}
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2',
        isDark
          ? 'focus-visible:outline-border-10'
          : 'focus-visible:outline-primary-main',
        className,
      )}
      href={getAppHref(href)}
      onClick={handleClick}
    >
      <span className="relative inline-flex size-8 shrink-0 items-center justify-center lg:size-10">
        {darkOutlineSrc ? (
          <img
            alt=""
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 size-full object-contain transition-opacity duration-300 ease-out',
              isDark ? 'opacity-100' : 'opacity-0',
            )}
            decoding="async"
            height={40}
            src={darkOutlineSrc}
            width={40}
          />
        ) : null}
        <img
          alt=""
          className="relative size-full object-contain"
          decoding="async"
          height={40}
          src={iconSrc}
          width={40}
        />
      </span>
      <span
        className={cn(
          'text-body-xl-regular whitespace-nowrap transition-colors duration-300',
          isDark ? 'text-disable-40' : 'text-body-60',
        )}
      >
        <span className="logo-name">{name}</span>
        <span className="logo-name" aria-hidden="true">
          {' '}
        </span>
        <span
          className={cn(
            'text-body-xl-semibold transition-colors duration-300',
            isDark ? 'text-border-10' : 'text-title-100',
          )}
        >
          {descriptor}
        </span>
      </span>
    </a>
  )
}
