import type Lenis from 'lenis'

let activeLenis: Lenis | null = null

const SCROLL_DURATION = 1.2
const SCROLL_TOP_DURATION = 1.4
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4

export function registerLenis(instance: Lenis | null) {
  activeLenis = instance
}

export function pauseSmoothScroll() {
  activeLenis?.stop()
}

export function resumeSmoothScroll() {
  activeLenis?.start()
}

export function resizeSmoothScroll() {
  activeLenis?.resize()
}

export function scrollToPosition(
  top: number,
  prefersReducedMotion = false,
  duration = SCROLL_DURATION,
) {
  const clampedTop = Math.max(0, top)

  if (activeLenis) {
    activeLenis.scrollTo(
      clampedTop,
      prefersReducedMotion
        ? { force: true, immediate: true }
        : {
            duration,
            easing: easeOutQuart,
            force: true,
          },
    )
    return
  }

  window.scrollTo({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    top: clampedTop,
  })
}

export interface ScrollToElementOptions {
  block?: 'start' | 'center'
  offset?: number
  prefersReducedMotion?: boolean
}

export function scrollToElement(
  target: string | HTMLElement,
  options: ScrollToElementOptions = {},
) {
  const { block = 'start', offset = 0, prefersReducedMotion = false } = options
  const element =
    typeof target === 'string' ? document.getElementById(target) : target

  if (!element) {
    return
  }

  const rect = element.getBoundingClientRect()
  const elementTop = rect.top + window.scrollY
  const top =
    block === 'center'
      ? elementTop - Math.max(0, (window.innerHeight - rect.height) * 0.5)
      : elementTop + offset

  scrollToPosition(top, prefersReducedMotion)
}

export function scrollToTop(prefersReducedMotion = false) {
  scrollToPosition(0, prefersReducedMotion, SCROLL_TOP_DURATION)
}
