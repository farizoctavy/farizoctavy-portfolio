import { useScroll, useSpring, useTransform } from 'motion/react'
import type { RefObject } from 'react'

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { SCROLL_PROGRESS_SPRING } from '@/lib/motion'

export function useScrollBlur(target: RefObject<HTMLElement | null>) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll({
    target,
    offset: ['start end', 'start start'],
  })
  const progress = useSpring(scrollYProgress, SCROLL_PROGRESS_SPRING)

  return {
    filter: useTransform(
      progress,
      [0, 0.75, 1],
      ['blur(0px)', 'blur(6px)', 'blur(14px)'],
    ),
    opacity: useTransform(progress, [0, 1], [1, 0.68]),
    enabled: !prefersReducedMotion,
  }
}
