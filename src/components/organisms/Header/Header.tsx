import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { FocusEvent, PointerEvent as ReactPointerEvent } from 'react'

import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { Logo } from '@/components/atoms/Logo'
import { RollingText } from '@/components/atoms/RollingText'
import { MobileMenu } from '@/components/molecules/MobileMenu'
import { NavLink } from '@/components/molecules/NavLink'
import type { NavigationContent } from '@/data/nav'
import { useCurrentPath } from '@/hooks/useCurrentPath'
import { useRollingText } from '@/hooks/useRollingText'
import { useSplashComplete, useSplashRun } from '@/hooks/useSplashComplete'
import { cn } from '@/lib/utils'

export interface HeaderProps {
  content: NavigationContent
}

const desktopBreakpoint = '(min-width: 64rem)'

export function Header({ content }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isDarkSurface, setIsDarkSurface] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const currentPath =
    useCurrentPath().replace(/\/+$/, '') || '/'
  const isHome = currentPath === '/'
  const activeId =
    content.items.find(
      (item) =>
        item.href === currentPath ||
        (item.href !== '/' && currentPath.startsWith(`${item.href}/`)),
    )?.id ?? null
  const ctaRoll = useRollingText()
  const splashComplete = useSplashComplete()
  const splashRun = useSplashRun()
  const splashNavigationAnimation = isHome && splashComplete && splashRun
  const isDark = isDarkSurface && !isMenuOpen

  useEffect(() => {
    let rafId = 0

    const updateHeaderState = () => {
      rafId = 0
      setIsScrolled(window.scrollY > 8)

      const headerHeight =
        headerRef.current?.getBoundingClientRect().height ?? 64
      const probeY = Math.min(
        window.innerHeight - 1,
        Math.max(12, headerHeight * 0.5),
      )
      const probeX = Math.floor(window.innerWidth * 0.5)
      const stack = document.elementsFromPoint(probeX, probeY)

      for (const el of stack) {
        if (headerRef.current?.contains(el)) {
          continue
        }
        const themed = el.closest<HTMLElement>('[data-header-theme]')
        if (themed) {
          setIsDarkSurface(themed.dataset.headerTheme === 'dark')
          return
        }
      }

      setIsDarkSurface(false)
    }

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateHeaderState)
      }
    }

    updateHeaderState()
    const settleTimer = window.setTimeout(updateHeaderState, 180)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })

    return () => {
      window.clearTimeout(settleTimer)
      if (rafId) {
        window.cancelAnimationFrame(rafId)
      }
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [currentPath])

  useEffect(() => {
    if (!isMenuOpen) {
      return
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    const handleOutsidePointer = (event: globalThis.PointerEvent) => {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)
    document.addEventListener('pointerdown', handleOutsidePointer)

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.removeEventListener('pointerdown', handleOutsidePointer)
    }
  }, [isMenuOpen])

  useEffect(() => {
    const media = window.matchMedia(desktopBreakpoint)
    const closeOnDesktop = () => {
      if (media.matches) {
        setIsMenuOpen(false)
      }
    }

    media.addEventListener('change', closeOnDesktop)
    return () => media.removeEventListener('change', closeOnDesktop)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) {
      return
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [isMenuOpen])

  const handleCtaPointerEnter = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'touch') {
      ctaRoll.play()
    }
  }

  const handleCtaFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.matches(':focus-visible')) {
      ctaRoll.play()
    }
  }

  const handleMenuClose = () => setIsMenuOpen(false)

  return (
    <header
      ref={headerRef}
      className={cn(
        'fixed inset-x-0 top-0 z-50 w-full border-b transition-[background-color,border-color,color,backdrop-filter] duration-300 ease-out',
        splashNavigationAnimation && 'motion-safe:animate-page-enter',
        isScrolled && !isMenuOpen
          ? isDark
            ? 'border-title-80/30 bg-primary-main/80 backdrop-blur-header'
            : 'border-border-30 bg-border-10/80 backdrop-blur-header'
          : 'border-transparent bg-transparent',
      )}
    >
      <div className="content-container relative z-[70] flex h-16 items-center justify-between lg:h-18">
        <Logo {...content.logo} tone={isDark ? 'dark' : 'light'} />

        <div className="hidden items-center gap-6 lg:flex">
          <nav aria-label="Primary navigation">
            <ul className="flex items-center gap-6">
              {content.items.map((item) => (
                <li key={item.id}>
                  <NavLink
                    active={activeId === item.id}
                    animateActive={splashNavigationAnimation}
                    item={item}
                    tone={isDark ? 'dark' : 'light'}
                  />
                </li>
              ))}
            </ul>
          </nav>
          <Button
            className={
              isDark
                ? 'border-border-10/70 bg-transparent text-border-10 hover:border-border-10 hover:bg-border-10 hover:text-primary-main focus-visible:border-border-10 focus-visible:bg-border-10 focus-visible:text-primary-main focus-visible:outline-border-10 active:bg-disable-40 active:text-primary-main'
                : undefined
            }
            fillOnHover={!isDark}
            href={content.callToAction.href}
            onFocus={handleCtaFocus}
            onPointerEnter={handleCtaPointerEnter}
          >
            <RollingText
              isPlaying={ctaRoll.isPlaying}
              onAnimationComplete={ctaRoll.complete}
            >
              {content.callToAction.label}
            </RollingText>
          </Button>
        </div>

        <button
          aria-controls="mobile-navigation"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          className={cn(
            'press-scale touch-target inline-flex items-center justify-center rounded-full transition-[background-color,color,transform] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden',
            isDark
              ? 'text-border-10 hover:bg-title-90 focus-visible:outline-border-10 active:bg-title-90'
              : 'text-primary-main hover:bg-border-20 focus-visible:outline-primary-main active:bg-border-20',
          )}
          onClick={() => setIsMenuOpen((open) => !open)}
          ref={menuButtonRef}
          type="button"
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              className="inline-flex"
              exit={{ opacity: 0, rotate: 90, scale: 0.8 }}
              initial={{ opacity: 0, rotate: -90, scale: 0.8 }}
              key={isMenuOpen ? 'close' : 'menu'}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
              <Icon
                className="size-6"
                name={isMenuOpen ? 'close' : 'bars-3-bottom-right'}
              />
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      <MobileMenu
        activeId={activeId}
        content={content}
        isOpen={isMenuOpen}
        menuId="mobile-navigation"
        navigationAnimation={splashNavigationAnimation}
        onClose={handleMenuClose}
      />
    </header>
  )
}
