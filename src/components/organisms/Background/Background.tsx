import { lazy, Suspense, useEffect, useState } from 'react'

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cn } from '@/lib/utils'

const ShapeGrid = lazy(() => import('@/components/vendor/reactbits/ShapeGrid'))

export interface BackgroundProps {
  className?: string
  paused?: boolean
  positioning?: 'fixed' | 'absolute'
}

interface BackgroundPalette {
  hoverColor: string
  hoverFillColor: string
  lineColor: string
  opacity: number
}

const readToken = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim()

export function Background({
  className,
  paused = false,
  positioning = 'fixed',
}: BackgroundProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const [isCoarsePointer, setIsCoarsePointer] = useState(false)
  const [palette, setPalette] = useState<BackgroundPalette | null>(null)

  useEffect(() => {
    const media = window.matchMedia('(pointer: coarse)')
    const updatePointer = () => setIsCoarsePointer(media.matches)

    updatePointer()
    media.addEventListener('change', updatePointer)

    setPalette({
      hoverColor: readToken('--color-disable-40') || '#E0E0E0',
      hoverFillColor: readToken('--color-disable-40') || '#E0E0E0',
      lineColor: readToken('--color-border-30') || '#EDEDED',
      opacity: Number(readToken('--background-grid-opacity')) || 1,
    })

    return () => media.removeEventListener('change', updatePointer)
  }, [])

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none inset-0 z-0 overflow-hidden',
        positioning === 'absolute' ? 'absolute' : 'fixed',
        className,
      )}
    >
      {palette && (
        <Suspense fallback={null}>
          <ShapeGrid
            backgroundColor="transparent"
            cellSize={isCoarsePointer ? 64 : 76}
            clickCascade={!isCoarsePointer && !prefersReducedMotion && !paused}
            direction="diagonal"
            dpr={isCoarsePointer ? 1 : undefined}
            fade={0.85}
            fillOpacity={isCoarsePointer ? 0.05 : 0.08}
            glow={isCoarsePointer ? 0.08 : 0.18}
            hoverColor={palette.hoverColor}
            hoverFillColor={palette.hoverFillColor}
            intro={!prefersReducedMotion}
            lineColor={palette.lineColor}
            lineWidth={0.75}
            opacity={palette.opacity}
            paused={paused}
            radius={isCoarsePointer ? 0.85 : 1.1}
            shape="square"
            speed={isCoarsePointer ? 0.12 : 0.2}
            tiltX={isCoarsePointer ? 0 : 4}
            tiltY={isCoarsePointer ? 0 : -4}
            trail={isCoarsePointer ? 0.45 : 0.75}
            twinkle={0}
          />
        </Suspense>
      )}
    </div>
  )
}
