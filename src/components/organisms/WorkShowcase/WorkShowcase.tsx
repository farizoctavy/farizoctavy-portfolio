import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { ArrowDownIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline'
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
} from 'motion/react'

import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { RollingText } from '@/components/atoms/RollingText'
import { OdometerFigure } from '@/components/molecules/OdometerFigure'
import type { WorkCategory, WorkItem, WorkPageContent } from '@/data/work'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useRollingText } from '@/hooks/useRollingText'
import { revealContainerVariants, revealItemVariants } from '@/lib/motion'
import { getAppHref, navigateTo } from '@/lib/navigation'
import {
  pauseSmoothScroll,
  resumeSmoothScroll,
  scrollToTop,
} from '@/lib/scroll'
import { cn } from '@/lib/utils'

export interface WorkShowcaseProps {
  background?: ReactNode
  content: WorkPageContent
  onHeroCoverageChange?: (covered: boolean) => void
}

type WorkViewMode = 'editorial' | 'grid' | 'index'

const VIEW_MODES: { id: WorkViewMode; label: string }[] = [
  { id: 'editorial', label: 'Editorial' },
  { id: 'grid', label: 'Grid' },
  { id: 'index', label: 'Index' },
]

function TypographicCover({
  item,
  compact = false,
}: {
  item: WorkItem
  compact?: boolean
}) {
  return (
    <div
      className={cn(
        'relative flex size-full flex-col justify-between overflow-hidden bg-primary-main text-border-10',
        compact ? 'p-4' : 'p-6 md:p-8 lg:p-10',
      )}
    >
      {/* Subtle architectural hairline grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--color-title-80) 1px, transparent 1px), linear-gradient(to bottom, var(--color-title-80) 1px, transparent 1px)',
          backgroundSize: compact ? '2.5rem 2.5rem' : '4rem 4rem',
        }}
      />

      <div className="relative z-10 flex items-center justify-between text-body-xs-regular uppercase tracking-widest text-disable-50">
        <span>{item.index}</span>
        <span>
          {item.category} · {item.year}
        </span>
      </div>

      <div className="relative z-10">
        <p
          className={cn(
            'font-normal leading-[0.94] tracking-[-0.04em] text-border-10 transition-transform duration-700 ease-out group-hover:translate-x-1 motion-reduce:transition-none',
            compact
              ? 'text-h6-bold'
              : 'text-[clamp(2rem,4.5vw,3.75rem)]',
          )}
        >
          <span className="block">{item.titleLines[0]}</span>
          <span className="block text-disable-40">{item.titleLines[1]}</span>
        </p>
      </div>
    </div>
  )
}

function ProjectVisualPlate({
  item,
  aspectClass,
  priority = false,
}: {
  item: WorkItem
  aspectClass: string
  priority?: boolean
}) {
  return (
    <div
      className={cn(
        'relative w-full overflow-hidden rounded-card-lg border border-border-30 bg-border-10',
        aspectClass,
      )}
    >
      {item.imageSrc ? (
        <img
          alt={item.imageAlt}
          className="block size-full scale-[1.03] object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-[1.03]"
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          src={item.imageSrc}
        />
      ) : (
        <TypographicCover item={item} />
      )}

      {/* Corner index & status plate */}
      <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex items-center justify-between gap-2">
        <span className="rounded-full border border-border-30/80 bg-border-10/90 px-2.5 py-1 text-body-xs-regular tracking-wide text-title-100 backdrop-blur-header">
          {item.index}
        </span>
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-body-xs-regular tracking-wide backdrop-blur-header',
            item.hasCaseStudy
              ? 'bg-primary-main/90 text-border-10'
              : 'border border-border-30/80 bg-border-10/90 text-title-90',
          )}
        >
          {item.statusLabel}
        </span>
      </div>
    </div>
  )
}

function getEditorialGridClass(index: number, total: number): string {
  if (total === 1) {
    return 'lg:col-span-9'
  }
  if (total === 2) {
    return index === 0 ? 'lg:col-span-7' : 'lg:col-span-5 lg:mt-20'
  }

  const pattern = index % 4
  if (pattern === 0) return 'lg:col-span-7'
  if (pattern === 1) return 'lg:col-span-5 lg:mt-24'
  if (pattern === 2) return 'lg:col-span-5'
  return 'lg:col-span-7 lg:mt-20'
}

function getEditorialAspectClass(): string {
  return 'aspect-[16/9]'
}

export function WorkShowcase({
  background,
  content,
  onHeroCoverageChange,
}: WorkShowcaseProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const exploreRoll = useRollingText()
  const spotlightRoll = useRollingText()

  const [activeCategory, setActiveCategory] = useState<WorkCategory>('All')
  const [viewMode, setViewMode] = useState<WorkViewMode>('editorial')
  const [hoveredIndexItem, setHoveredIndexItem] = useState<WorkItem | null>(
    null,
  )
  const [previewItem, setPreviewItem] = useState<WorkItem | null>(null)
  const [hasFinePointer, setHasFinePointer] = useState(false)

  const curtainRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)

  // Vision Mansion top 3px scroll progress hairline
  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.3,
  })

  // Spring-smoothed pointer coordinates for floating Index preview card
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothPreviewX = useSpring(pointerX, {
    stiffness: 240,
    damping: 28,
    mass: 0.35,
  })
  const smoothPreviewY = useSpring(pointerY, {
    stiffness: 240,
    damping: 28,
    mass: 0.35,
  })

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setHasFinePointer(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!onHeroCoverageChange) {
      return
    }

    const updateCoverage = () => {
      const curtain = curtainRef.current
      if (!curtain) return
      onHeroCoverageChange(curtain.getBoundingClientRect().top <= 0)
    }

    updateCoverage()
    window.addEventListener('scroll', updateCoverage, { passive: true })
    window.addEventListener('resize', updateCoverage, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateCoverage)
      window.removeEventListener('resize', updateCoverage)
    }
  }, [onHeroCoverageChange])

  // Sync native <dialog> modal open/close cleanly
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (previewItem) {
      if (!dialog.open) {
        dialog.showModal()
      }
      const previousOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      pauseSmoothScroll()
      return () => {
        document.body.style.overflow = previousOverflow
        resumeSmoothScroll()
      }
    }

    if (dialog.open) {
      dialog.close()
    }
  }, [previewItem])

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') {
      return content.items
    }
    return content.items.filter((item) => item.category === activeCategory)
  }, [activeCategory, content.items])

  const categoryCounts = useMemo(() => {
    const counts: Record<WorkCategory, number> = {
      All: content.items.length,
      'Product Design': 0,
      Dashboard: 0,
      'Web Experience': 0,
    }
    for (const item of content.items) {
      counts[item.category] += 1
    }
    return counts
  }, [content.items])

  const handleInternalLink = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      !href.startsWith('/')
    ) {
      return
    }
    event.preventDefault()
    navigateTo(href)
  }

  const openProjectPreview = (item: WorkItem, triggerEl: HTMLElement) => {
    lastTriggerRef.current = triggerEl
    setPreviewItem(item)
  }

  const closeProjectPreview = () => {
    setPreviewItem(null)
    lastTriggerRef.current?.focus()
  }

  const scrollToArchive = () => {
    const element = document.getElementById('work-archive')
    element?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  const handleIndexPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!hasFinePointer || prefersReducedMotion) return
    const previewWidth = 304
    const previewHeight = 200
    const offsetX = 28
    const clampedX = Math.min(
      event.clientX + offsetX,
      window.innerWidth - previewWidth - 24,
    )
    const clampedY = Math.min(
      Math.max(event.clientY - previewHeight / 2, 88),
      window.innerHeight - previewHeight - 24,
    )
    pointerX.set(clampedX)
    pointerY.set(clampedY)
  }

  return (
    <article aria-label="Selected Work Archive" className="relative w-full">
      {/* Top 3px Scroll Progress Hairline (Vision Mansion .yap) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 right-0 left-0 z-[60] h-[3px] origin-left bg-primary-main"
        style={{ scaleX: prefersReducedMotion ? 0 : smoothProgress }}
      />

      {/* 1. STATIONARY FULL-BLEED STICKY EDITORIAL HERO BEHIND RISING WHITE CURTAIN */}
      <section
        aria-labelledby="work-hero-title"
        className="sticky top-0 z-0 flex h-svh min-h-[34rem] w-full flex-col overflow-hidden bg-border-10 pt-[var(--main-padding-top)] lg:pt-[var(--main-padding-top-lg)]"
      >
        {background}

        <motion.div
          animate="visible"
          className="content-container relative z-10 flex flex-1 flex-col justify-between py-8 md:py-12 lg:py-14"
          initial={prefersReducedMotion ? false : 'hidden'}
          variants={revealContainerVariants}
        >
          {/* Top metadata hairline row */}
          <motion.div
            className="flex flex-wrap items-center justify-between gap-4 border-b border-border-30 pb-4 text-body-xs-regular uppercase tracking-widest text-body-60 md:text-body-s-regular"
            variants={revealItemVariants}
          >
            <span>{content.hero.eyebrow}</span>
            <span className="hidden sm:inline">BANDUNG, INDONESIA</span>
          </motion.div>

          {/* Center Editorial Title + Giant Odometer Metric */}
          <div className="my-auto grid items-end gap-8 py-8 lg:grid-cols-12 lg:gap-10">
            <motion.div className="lg:col-span-8" variants={revealItemVariants}>
              <h1
                className="text-[clamp(3.25rem,10vw,8.5rem)] font-normal leading-[0.88] tracking-[-0.045em] text-title-100"
                id="work-hero-title"
              >
                <span className="block">{content.hero.titleLines[0]}</span>
                <span className="block">{content.hero.titleLines[1]}</span>
              </h1>
            </motion.div>

            <motion.div
              className="flex flex-col items-start gap-5 lg:col-span-4 lg:items-end lg:text-right"
              variants={revealItemVariants}
            >
              <div className="flex flex-col items-start lg:items-end">
                <OdometerFigure
                  className="text-title-100"
                  unit={content.hero.countUnit}
                  value={content.hero.countValue}
                />
                <span className="mt-2 text-body-xs-regular uppercase tracking-widest text-body-60">
                  {content.hero.countCaption}
                </span>
              </div>

              <p className="max-w-sm text-body-m-regular leading-relaxed text-body-70 md:text-body-l-regular">
                {content.hero.statement}
              </p>
            </motion.div>
          </div>

          {/* Bottom disciplines & explore trigger */}
          <motion.div
            className="flex flex-col gap-4 border-t border-border-30 pt-5 sm:flex-row sm:items-center sm:justify-between md:pt-6"
            variants={revealItemVariants}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-xs-regular text-body-60 md:text-body-s-regular">
              {content.hero.disciplines.map((discipline, idx) => (
                <span
                  className="inline-flex items-center gap-3"
                  key={discipline}
                >
                  <span>{discipline}</span>
                  {idx < content.hero.disciplines.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="size-1 rounded-full bg-disable-50"
                    />
                  )}
                </span>
              ))}
            </div>

            <button
              className="touch-target inline-flex items-center gap-2 self-start text-body-m-regular text-title-100 transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-main sm:self-auto"
              onClick={scrollToArchive}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) {
                  if (window.scrollY > 0) {
                    scrollToTop(prefersReducedMotion)
                  }
                  exploreRoll.play()
                }
              }}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'touch') {
                  exploreRoll.play()
                }
              }}
              type="button"
            >
              <RollingText
                isPlaying={exploreRoll.isPlaying}
                onAnimationComplete={exploreRoll.complete}
              >
                {content.hero.scrollLabel}
              </RollingText>
              <ArrowDownIcon aria-hidden="true" className="size-4" />
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. RISING WHITE ARCHIVE CURTAIN */}
      <div
        className="relative z-10 w-full scroll-mt-[var(--header-height)] border-t border-border-30 bg-border-10 text-title-100"
        id="work-archive"
        ref={curtainRef}
      >
        <section
          aria-labelledby="work-catalog-heading"
          className="content-container py-16 md:py-24 lg:py-28"
        >
          <h2 className="sr-only" id="work-catalog-heading">
            Project Archive
          </h2>

          {/* Minimalist Filter & Multi-Mode View Switcher Bar */}
          <div className="flex flex-col gap-5 border-b border-border-30 pb-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Category Filter Group */}
            <div
              aria-label="Filter projects by discipline"
              className="flex flex-wrap items-center gap-2"
              role="group"
            >
              {content.categories.map((category) => {
                const isActive = activeCategory === category
                const count = String(categoryCounts[category]).padStart(2, '0')
                return (
                  <button
                    aria-pressed={isActive}
                    className={cn(
                      'touch-target relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-body-s-regular transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main md:text-body-m-regular',
                      isActive
                        ? 'text-border-10'
                        : 'border border-border-30 text-title-90 hover:border-primary-main hover:text-title-100',
                    )}
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    type="button"
                  >
                    {isActive && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-primary-main"
                        layoutId={
                          prefersReducedMotion ? undefined : 'work-category-pill'
                        }
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                    <span
                      className={cn(
                        'relative z-10 text-body-xs-regular',
                        isActive ? 'text-disable-40' : 'text-body-60',
                      )}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Right: Live Count + View Mode Switcher (Editorial | Grid | Index) */}
            <div className="flex flex-wrap items-center justify-between gap-4 lg:justify-end">
              <p
                aria-live="polite"
                className="text-body-xs-regular uppercase tracking-widest text-body-60"
              >
                {String(filteredItems.length).padStart(2, '0')} /{' '}
                {String(content.items.length).padStart(2, '0')} Works
              </p>

              <div
                aria-label="Layout view mode"
                className="inline-flex items-center rounded-full bg-border-20 p-1"
                role="group"
              >
                {VIEW_MODES.map((mode) => {
                  const isActive = viewMode === mode.id
                  return (
                    <button
                      aria-pressed={isActive}
                      className={cn(
                        'touch-target relative rounded-full px-3.5 py-1.5 text-body-s-regular transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main',
                        isActive
                          ? 'text-title-100'
                          : 'text-body-60 hover:text-title-100',
                      )}
                      key={mode.id}
                      onClick={() => {
                        setViewMode(mode.id)
                        setHoveredIndexItem(null)
                      }}
                      type="button"
                    >
                      {isActive && (
                        <motion.span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-border-10 shadow-card"
                          layoutId={
                            prefersReducedMotion ? undefined : 'work-view-pill'
                          }
                          transition={{
                            type: 'spring',
                            stiffness: 400,
                            damping: 34,
                          }}
                        />
                      )}
                      <span className="relative z-10">{mode.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Archive Content Views */}
          <div className="mt-12 md:mt-16">
            <LayoutGroup id="work-archive-layout">
              {/* MODE 1: EDITORIAL STAGGERED ASYMMETRIC GALLERY (Kononenko .lxo + Vision Mansion) */}
              {viewMode === 'editorial' && (
                <motion.div
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-1 items-start gap-12 md:gap-14 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-20"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  key="view-editorial"
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <AnimatePresence mode="popLayout">
                    {filteredItems.map((item, idx) => {
                      const gridClass = getEditorialGridClass(
                        idx,
                        filteredItems.length,
                      )
                      const aspectClass = getEditorialAspectClass()

                      const cardInner = (
                        <>
                          <ProjectVisualPlate
                            aspectClass={aspectClass}
                            item={item}
                            priority={idx === 0}
                          />

                          <div className="mt-4 flex flex-col gap-3 border-b border-border-30 pb-5 md:mt-5 md:pb-6">
                            <div className="flex items-start justify-between gap-4">
                              {/* Dual-layer vertical text-wipe title (Vision Mansion .kma) */}
                              <div className="relative overflow-hidden">
                                <h3 className="text-[clamp(1.375rem,2.6vw,2rem)] font-normal leading-tight tracking-[-0.025em] text-title-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                                  {item.title}
                                </h3>
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 block translate-y-full text-[clamp(1.375rem,2.6vw,2rem)] font-normal leading-tight tracking-[-0.025em] text-title-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 motion-reduce:hidden"
                                >
                                  {item.title}
                                </span>
                              </div>

                              <span
                                aria-hidden="true"
                                className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border-30 text-title-100 transition-[background-color,border-color,color,transform] duration-300 ease-out group-hover:border-primary-main group-hover:bg-primary-main group-hover:text-border-10"
                              >
                                <ArrowUpRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                              </span>
                            </div>

                            <p className="max-w-xl text-body-m-regular leading-relaxed text-body-70 md:text-body-l-regular">
                              {item.summary}
                            </p>

                            <div className="mt-1 flex flex-wrap items-center justify-between gap-3 text-body-xs-regular text-body-60 md:text-body-s-regular">
                              <span className="inline-flex items-center gap-2.5">
                                <span>{item.category}</span>
                                <span
                                  aria-hidden="true"
                                  className="size-1 rounded-full bg-disable-50"
                                />
                                <span>{item.role}</span>
                              </span>
                              <span>{item.year}</span>
                            </div>
                          </div>
                        </>
                      )

                      return (
                        <motion.article
                          animate={{ opacity: 1, y: 0 }}
                          className={cn('min-w-0', gridClass)}
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: 16 }
                          }
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 28 }
                          }
                          key={item.id}
                          transition={{
                            duration: 0.55,
                            delay: prefersReducedMotion ? 0 : idx * 0.05,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          {item.hasCaseStudy && item.href ? (
                            <a
                              aria-label={`${item.title} — ${item.statusLabel}`}
                              className="group block text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-main"
                              href={getAppHref(item.href)}
                              onClick={(event) =>
                                handleInternalLink(event, item.href!)
                              }
                            >
                              {cardInner}
                            </a>
                          ) : (
                            <button
                              aria-label={`${item.title} — open project preview`}
                              className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-main"
                              onClick={(event) =>
                                openProjectPreview(item, event.currentTarget)
                              }
                              type="button"
                            >
                              {cardInner}
                            </button>
                          )}
                        </motion.article>
                      )
                    })}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* MODE 2: CLEAN 2-COLUMN SWISS CATALOG GRID */}
              {viewMode === 'grid' && (
                <motion.div
                  animate={{ opacity: 1 }}
                  className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 md:gap-y-16"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  key="view-grid"
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <AnimatePresence mode="popLayout">
                    {filteredItems.map((item, idx) => {
                      const gridInner = (
                        <>
                          <ProjectVisualPlate
                            aspectClass="aspect-[16/9]"
                            item={item}
                            priority={idx < 2}
                          />
                          <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-border-30 pb-4">
                            <div className="min-w-0">
                              <h3 className="truncate text-h7-bold font-normal tracking-tight text-title-100">
                                {item.title}
                              </h3>
                              <p className="mt-1 text-body-s-regular text-body-60">
                                {item.category} · {item.year}
                              </p>
                            </div>
                            <ArrowUpRightIcon
                              aria-hidden="true"
                              className="size-5 shrink-0 text-title-90 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </div>
                        </>
                      )

                      return (
                        <motion.article
                          animate={{ opacity: 1, y: 0 }}
                          className="min-w-0"
                          exit={
                            prefersReducedMotion
                              ? { opacity: 0 }
                              : { opacity: 0, y: 12 }
                          }
                          initial={
                            prefersReducedMotion
                              ? false
                              : { opacity: 0, y: 20 }
                          }
                          key={item.id}
                          transition={{
                            duration: 0.5,
                            delay: prefersReducedMotion ? 0 : idx * 0.04,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          {item.hasCaseStudy && item.href ? (
                            <a
                              aria-label={`${item.title} — ${item.statusLabel}`}
                              className="group block text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-main"
                              href={getAppHref(item.href)}
                              onClick={(event) =>
                                handleInternalLink(event, item.href!)
                              }
                            >
                              {gridInner}
                            </a>
                          ) : (
                            <button
                              aria-label={`${item.title} — open project preview`}
                              className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-main"
                              onClick={(event) =>
                                openProjectPreview(item, event.currentTarget)
                              }
                              type="button"
                            >
                              {gridInner}
                            </button>
                          )}
                        </motion.article>
                      )
                    })}
                  </AnimatePresence>
                </motion.div>
              )}

              {/* MODE 3: ARCHITECTURAL INDEX TABLE (Kononenko .lmr Hover Inversion + Floating Preview) */}
              {viewMode === 'index' && (
                <motion.div
                  animate={{ opacity: 1 }}
                  className="relative"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  key="view-index"
                  onPointerLeave={() => setHoveredIndexItem(null)}
                  onPointerMove={handleIndexPointerMove}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  {/* Column Header Row */}
                  <div
                    aria-hidden="true"
                    className="hidden grid-cols-[3.5rem_1.5fr_1fr_1.1fr_4.5rem_auto] items-center gap-4 border-b border-border-30 px-4 pb-3 text-body-xs-regular uppercase tracking-widest text-body-60 md:grid"
                  >
                    <span>No.</span>
                    <span>Project</span>
                    <span>Discipline</span>
                    <span>Role</span>
                    <span>Year</span>
                    <span className="text-right">Action</span>
                  </div>

                  <ul className="border-t border-border-30 md:border-t-0">
                    {filteredItems.map((item) => {
                      const rowContent = (
                        <>
                          <span className="text-body-s-regular text-body-60 transition-colors group-hover:text-disable-40 group-focus-visible:text-disable-40">
                            {item.index}
                          </span>
                          <div className="min-w-0">
                            <h3 className="truncate text-body-xl-regular font-normal text-title-100 transition-colors group-hover:text-border-10 group-focus-visible:text-border-10 md:text-h7-bold md:font-normal">
                              {item.title}
                            </h3>
                            <p className="mt-0.5 text-body-xs-regular text-body-60 transition-colors group-hover:text-disable-40 group-focus-visible:text-disable-40 md:hidden">
                              {item.category} · {item.year}
                            </p>
                          </div>
                          <span className="hidden text-body-m-regular text-body-70 transition-colors group-hover:text-disable-40 group-focus-visible:text-disable-40 md:block">
                            {item.category}
                          </span>
                          <span className="hidden truncate text-body-m-regular text-body-70 transition-colors group-hover:text-disable-40 group-focus-visible:text-disable-40 md:block">
                            {item.role}
                          </span>
                          <span className="hidden text-body-m-regular text-body-60 transition-colors group-hover:text-disable-40 group-focus-visible:text-disable-40 md:block">
                            {item.year}
                          </span>
                          <span className="inline-flex items-center justify-end gap-2 text-body-s-regular text-title-90 transition-colors group-hover:text-border-10 group-focus-visible:text-border-10">
                            <span className="hidden sm:inline">
                              {item.hasCaseStudy ? 'Case Study' : 'Preview'}
                            </span>
                            <ArrowUpRightIcon
                              aria-hidden="true"
                              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </span>
                        </>
                      )

                      const rowClassName =
                        'group touch-target grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-border-30 px-2 py-5 text-left transition-colors duration-200 ease-out hover:bg-primary-main hover:text-border-10 focus-visible:bg-primary-main focus-visible:text-border-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-main md:grid-cols-[3.5rem_1.5fr_1fr_1.1fr_4.5rem_auto] md:px-4 md:py-6'

                      return (
                        <li key={item.id}>
                          {item.hasCaseStudy && item.href ? (
                            <a
                              aria-label={`${item.title} — ${item.statusLabel}`}
                              className={rowClassName}
                              href={getAppHref(item.href)}
                              onClick={(event) =>
                                handleInternalLink(event, item.href!)
                              }
                              onPointerEnter={() => setHoveredIndexItem(item)}
                            >
                              {rowContent}
                            </a>
                          ) : (
                            <button
                              aria-label={`${item.title} — open project preview`}
                              className={rowClassName}
                              onClick={(event) =>
                                openProjectPreview(item, event.currentTarget)
                              }
                              onPointerEnter={() => setHoveredIndexItem(item)}
                              type="button"
                            >
                              {rowContent}
                            </button>
                          )}
                        </li>
                      )
                    })}
                  </ul>

                  {/* Desktop Floating Spring Preview Frame */}
                  {hasFinePointer && !prefersReducedMotion && (
                    <AnimatePresence>
                      {hoveredIndexItem && (
                        <motion.div
                          animate={{ opacity: 1, scale: 1 }}
                          aria-hidden="true"
                          className="pointer-events-none fixed top-0 left-0 z-40 hidden w-[19rem] overflow-hidden rounded-card-md border border-border-30 bg-border-10 shadow-soft lg:block"
                          exit={{ opacity: 0, scale: 0.94 }}
                          initial={{ opacity: 0, scale: 0.94 }}
                          style={{
                            x: smoothPreviewX,
                            y: smoothPreviewY,
                          }}
                          transition={{
                            duration: 0.2,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <div className="aspect-[16/9] w-full overflow-hidden bg-border-10">
                            {hoveredIndexItem.imageSrc ? (
                              <img
                                alt=""
                                className="size-full scale-[1.03] object-cover object-center"
                                src={hoveredIndexItem.imageSrc}
                              />
                            ) : (
                              <TypographicCover compact item={hoveredIndexItem} />
                            )}
                          </div>
                          <div className="flex items-center justify-between bg-border-10 px-3 py-2 text-body-xs-regular text-title-90">
                            <span className="truncate">
                              {hoveredIndexItem.title}
                            </span>
                            <span className="shrink-0 text-body-60">
                              {hoveredIndexItem.statusLabel}
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  )}
                </motion.div>
              )}
            </LayoutGroup>
          </div>
        </section>

        {/* 3. DARK SPOTLIGHT CANVAS: FEATURED CASE STUDY + DESIGN APPROACH (Kononenko Dark Band) */}
        <section
          aria-labelledby="work-spotlight-heading"
          className="w-full bg-primary-main py-20 text-border-10 md:py-28 lg:py-36"
        >
          <div className="content-container">
            <motion.div
              animate={prefersReducedMotion ? 'visible' : undefined}
              className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12"
              initial={prefersReducedMotion ? false : 'hidden'}
              variants={revealContainerVariants}
              viewport={{ amount: 0.18, once: false }}
              whileInView={prefersReducedMotion ? undefined : 'visible'}
            >
              {/* Left Narrative Column */}
              <motion.div
                className="lg:col-span-5"
                variants={revealItemVariants}
              >
                <p className="text-body-xs-regular uppercase tracking-widest text-disable-50">
                  {content.spotlight.eyebrow}
                </p>

                <a
                  className="group mt-5 inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-10"
                  href={getAppHref(content.spotlight.href)}
                  onClick={(event) =>
                    handleInternalLink(event, content.spotlight.href)
                  }
                >
                  <div className="relative overflow-hidden">
                    <h2
                      className="text-[clamp(2.25rem,5.2vw,4.25rem)] font-normal leading-[0.94] tracking-[-0.035em] text-border-10 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                      id="work-spotlight-heading"
                    >
                      <span className="block">
                        {content.spotlight.titleLines[0]}
                      </span>
                      <span className="block">
                        {content.spotlight.titleLines[1]}
                      </span>
                    </h2>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 block translate-y-full text-[clamp(2.25rem,5.2vw,4.25rem)] font-normal leading-[0.94] tracking-[-0.035em] text-border-10 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 motion-reduce:hidden"
                    >
                      <span className="block">
                        {content.spotlight.titleLines[0]}
                      </span>
                      <span className="block">
                        {content.spotlight.titleLines[1]}
                      </span>
                    </span>
                  </div>
                </a>

                <p className="mt-6 max-w-md text-body-l-regular leading-relaxed text-disable-50">
                  {content.spotlight.summary}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {content.spotlight.tags.map((tag) => (
                    <span
                      className="rounded-full border border-title-80/60 px-3 py-1 text-body-xs-regular text-disable-40"
                      key={tag}
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-title-80/40 pt-6">
                  <div>
                    <p className="text-[clamp(1.75rem,3vw,2.5rem)] font-normal leading-none tracking-[-0.03em] text-border-10">
                      {content.spotlight.metricValue}{' '}
                      <span className="text-body-m-regular text-disable-50">
                        {content.spotlight.metricUnit}
                      </span>
                    </p>
                    <p className="mt-1 text-body-xs-regular uppercase tracking-wider text-disable-50">
                      {content.spotlight.metricCaption}
                    </p>
                  </div>

                  <Button
                    ariaLabel={content.spotlight.ctaLabel}
                    href={getAppHref(content.spotlight.href)}
                    onClick={(event) =>
                      handleInternalLink(
                        event as MouseEvent<HTMLAnchorElement>,
                        content.spotlight.href,
                      )
                    }
                    onFocus={(event) => {
                      if (event.currentTarget.matches(':focus-visible')) {
                        spotlightRoll.play()
                      }
                    }}
                    onPointerEnter={(event) => {
                      if (event.pointerType !== 'touch') {
                        spotlightRoll.play()
                      }
                    }}
                    rightIcon={
                      <ArrowUpRightIcon aria-hidden="true" className="size-4" />
                    }
                    variant="inverse"
                  >
                    <RollingText
                      isPlaying={spotlightRoll.isPlaying}
                      onAnimationComplete={spotlightRoll.complete}
                    >
                      {content.spotlight.ctaLabel}
                    </RollingText>
                  </Button>
                </div>
              </motion.div>

              {/* Right Showcase Frame */}
              <motion.div
                className="lg:col-span-7"
                variants={revealItemVariants}
              >
                <a
                  aria-label={`Read ${content.spotlight.titleLines.join(' ')} case study`}
                  className="group block overflow-hidden border border-title-80/50 bg-title-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-border-10"
                  href={getAppHref(content.spotlight.href)}
                  onClick={(event) =>
                    handleInternalLink(event, content.spotlight.href)
                  }
                >
                  <img
                    alt={content.spotlight.imageAlt}
                    className="block h-auto w-full scale-[1.035] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100 motion-reduce:scale-100 motion-reduce:transition-none"
                    loading="lazy"
                    src={content.spotlight.imageSrc}
                  />
                </a>
              </motion.div>
            </motion.div>

            {/* Approach Strip (01 — 03) */}
            <div className="mt-20 border-t border-title-80/40 pt-16 md:mt-28 md:pt-20">
              <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-4">
                  <p className="text-body-xs-regular uppercase tracking-widest text-disable-50">
                    {content.approach.eyebrow}
                  </p>
                  <h2 className="mt-3 text-[clamp(1.625rem,3.2vw,2.5rem)] font-normal leading-[1.12] tracking-[-0.03em] text-border-10">
                    {content.approach.heading}
                  </h2>
                </div>

                <motion.ol
                  animate={prefersReducedMotion ? 'visible' : undefined}
                  className="grid gap-8 sm:grid-cols-3 lg:col-span-8 lg:gap-10"
                  initial={prefersReducedMotion ? false : 'hidden'}
                  variants={revealContainerVariants}
                  viewport={{ amount: 0.2, once: false }}
                  whileInView={prefersReducedMotion ? undefined : 'visible'}
                >
                  {content.approach.pillars.map((pillar) => (
                    <motion.li
                      className="border-t border-title-80/50 pt-5"
                      key={pillar.number}
                      variants={revealItemVariants}
                    >
                      <span className="text-body-xs-regular tracking-widest text-disable-50">
                        {pillar.number}
                      </span>
                      <h3 className="mt-3 text-body-xl-regular font-normal text-border-10">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 text-body-m-regular leading-relaxed text-disable-50">
                        {pillar.description}
                      </p>
                    </motion.li>
                  ))}
                </motion.ol>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 4. ACCESSIBLE NATIVE <dialog> QUICK-VIEW FOR ARCHIVE ITEMS */}
      <dialog
        aria-labelledby="work-preview-title"
        className="m-auto max-h-[90dvh] w-[min(calc(100vw-2rem),46rem)] flex-col overflow-hidden rounded-card-md border border-border-30 bg-border-10 p-0 text-title-100 shadow-soft backdrop:bg-primary-main/55 backdrop:backdrop-blur-xs open:flex"
        data-lenis-prevent
        onCancel={(event) => {
          event.preventDefault()
          closeProjectPreview()
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeProjectPreview()
          }
        }}
        ref={dialogRef}
      >
        {previewItem && (
          <>
            {/* Sticky Modal Header */}
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border-30 bg-border-10 px-6 py-4 md:px-8 md:py-5">
              <div>
                <p className="text-body-xs-regular uppercase tracking-widest text-body-60">
                  {previewItem.index} · {previewItem.category} ·{' '}
                  {previewItem.year}
                </p>
                <h2
                  className="mt-1 text-[clamp(1.375rem,2.6vw,2rem)] font-normal leading-tight tracking-[-0.03em] text-title-100"
                  id="work-preview-title"
                >
                  {previewItem.title}
                </h2>
              </div>

              <button
                aria-label="Close project preview"
                className="touch-target inline-flex items-center justify-center rounded-full border border-border-30 text-title-100 transition-colors hover:border-primary-main hover:bg-primary-main hover:text-border-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main"
                onClick={closeProjectPreview}
                type="button"
              >
                <Icon className="size-4" name="close" />
              </button>
            </div>

            {/* Scrollable Modal Body (Lenis-safe) */}
            <div
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 md:px-8 md:py-6"
              data-lenis-prevent
            >
              <div className="aspect-[16/9] w-full overflow-hidden rounded-card-md border border-border-30 bg-border-10">
                {previewItem.imageSrc ? (
                  <img
                    alt={previewItem.imageAlt}
                    className="size-full scale-[1.03] object-cover object-center"
                    src={previewItem.imageSrc}
                  />
                ) : (
                  <TypographicCover item={previewItem} />
                )}
              </div>

              <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-border-30 py-3.5 sm:grid-cols-3">
                <div>
                  <dt className="text-body-xs-regular uppercase tracking-wider text-body-60">
                    Client
                  </dt>
                  <dd className="mt-1 text-body-m-regular text-title-100">
                    {previewItem.client}
                  </dd>
                </div>
                <div>
                  <dt className="text-body-xs-regular uppercase tracking-wider text-body-60">
                    Role
                  </dt>
                  <dd className="mt-1 text-body-m-regular text-title-100">
                    {previewItem.role}
                  </dd>
                </div>
                <div>
                  <dt className="text-body-xs-regular uppercase tracking-wider text-body-60">
                    Status
                  </dt>
                  <dd className="mt-1 text-body-m-regular text-title-100">
                    {previewItem.statusLabel}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 text-body-m-regular leading-relaxed text-title-90 md:text-body-l-regular">
                {previewItem.overview}
              </p>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-body-xs-regular uppercase tracking-widest text-body-60">
                    Highlights
                  </h3>
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {previewItem.highlights.map((highlight) => (
                      <li
                        className="flex items-start gap-2.5 text-body-s-regular leading-relaxed text-body-70 md:text-body-m-regular"
                        key={highlight}
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1 shrink-0 rounded-full bg-primary-main"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-body-xs-regular uppercase tracking-widest text-body-60">
                    Deliverables
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {previewItem.deliverables.map((deliverable) => (
                      <span
                        className="rounded-full border border-border-30 bg-border-20 px-3 py-1 text-body-xs-regular text-title-90"
                        key={deliverable}
                      >
                        {deliverable}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-border-30 bg-border-10 px-6 py-4 md:px-8">
              <p className="text-body-s-regular text-body-60">
                Full case study coming soon.
              </p>
              <Button onClick={closeProjectPreview} variant="outline">
                Close preview
              </Button>
            </div>
          </>
        )}
      </dialog>
    </article>
  )
}
