import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDownIcon, ChevronDownIcon } from '@heroicons/react/24/outline'
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
} from 'motion/react'

import { OdometerFigure } from '@/components/molecules/OdometerFigure'
import type { ServicesPageContent } from '@/data/services'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import {
  revealContainerVariants,
  revealItemVariants,
  SCROLL_PROGRESS_SPRING,
} from '@/lib/motion'
import { scrollToElement as smoothScrollToElement } from '@/lib/scroll'
import { cn } from '@/lib/utils'
import { useScrollBlur } from '@/hooks/useScrollBlur'

export interface ServicesShowcaseProps {
  background?: ReactNode
  content: ServicesPageContent
  onHeroCoverageChange?: (covered: boolean) => void
}

const CATALOG_FOCAL_RATIO = 0.42

export function ServicesShowcase({
  background,
  content,
  onHeroCoverageChange,
}: ServicesShowcaseProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const curtainRef = useRef<HTMLDivElement>(null)
  const heroBlur = useScrollBlur(curtainRef)
  const workflowTrackRef = useRef<HTMLDivElement>(null)
  const rowNodesRef = useRef<Map<string, HTMLElement>>(new Map())

  const [activeIndex, setActiveIndex] = useState<number>(0)
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(
    content.faq.items[0]?.id ?? null,
  )

  // Single-source-of-truth progress directly tied to row centers (1/N -> 1)
  const itemCount = Math.max(1, content.catalog.items.length)
  const catalogBarProgress = useMotionValue(1 / itemCount)
  const smoothCatalogBarProgress = useSpring(
    catalogBarProgress,
    SCROLL_PROGRESS_SPRING,
  )

  const { scrollYProgress: workflowProgress } = useScroll({
    target: workflowTrackRef,
    offset: ['start 85%', 'end 65%'],
  })
  const smoothWorkflowProgress = useSpring(
    workflowProgress,
    SCROLL_PROGRESS_SPRING,
  )

  // Pause ShapeGrid once covered + compute exact active service row & synced bar
  useEffect(() => {
    let rafId = 0

    const syncScrollState = () => {
      rafId = 0

      if (onHeroCoverageChange && curtainRef.current) {
        onHeroCoverageChange(curtainRef.current.getBoundingClientRect().top <= 0)
      }

      const items = content.catalog.items
      if (items.length === 0) {
        return
      }

      const centers: number[] = []
      for (const item of items) {
        const node = rowNodesRef.current.get(item.id)
        if (!node) {
          return
        }
        const rect = node.getBoundingClientRect()
        centers.push(rect.top + rect.height * 0.5)
      }

      const focalY = window.innerHeight * CATALOG_FOCAL_RATIO
      const firstCenter = centers[0]
      const lastCenter = centers[centers.length - 1]
      const span = Math.max(1, lastCenter - firstCenter)

      // Continuous normalized position between first row center (0) and last row center (1)
      const rawRatio = Math.min(1, Math.max(0, (focalY - firstCenter) / span))
      // Map [0..1] onto [1/N..1] so the bar sits aligned with the active step 1..N
      const barFill = (1 + rawRatio * (items.length - 1)) / items.length
      catalogBarProgress.set(barFill)

      // Find exact nearest row to focal line
      let closestIndex = 0
      let closestDistance = Number.POSITIVE_INFINITY
      for (let i = 0; i < centers.length; i += 1) {
        const distance = Math.abs(centers[i] - focalY)
        if (distance < closestDistance) {
          closestDistance = distance
          closestIndex = i
        }
      }

      setActiveIndex((prev) => (prev === closestIndex ? prev : closestIndex))
    }

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncScrollState)
      }
    }

    syncScrollState()
    const settleTimer = window.setTimeout(syncScrollState, 160)
    window.addEventListener('scroll', scheduleSync, { passive: true })
    window.addEventListener('resize', scheduleSync, { passive: true })

    return () => {
      window.clearTimeout(settleTimer)
      if (rafId) {
        window.cancelAnimationFrame(rafId)
      }
      window.removeEventListener('scroll', scheduleSync)
      window.removeEventListener('resize', scheduleSync)
    }
  }, [catalogBarProgress, content.catalog.items, onHeroCoverageChange])

  const registerRowNode = (id: string, node: HTMLElement | null) => {
    if (node) {
      rowNodesRef.current.set(id, node)
    } else {
      rowNodesRef.current.delete(id)
    }
  }

  const scrollToElement = (
    elementId: string,
    block: 'start' | 'center' = 'start',
  ) => {
    smoothScrollToElement(elementId, {
      block,
      prefersReducedMotion,
    })
  }

  const activeService =
    content.catalog.items[activeIndex] ?? content.catalog.items[0]

  return (
    <div className="relative w-full">
      {/* 1. FULL-VIEWPORT STICKY MINIMALIST HERO */}
      <motion.section
        aria-labelledby="services-hero-heading"
        className="sticky top-0 z-0 flex min-h-svh w-full flex-col justify-between overflow-hidden bg-border-10 pt-[var(--main-padding-top)] text-title-100 lg:pt-[var(--main-padding-top-lg)]"
        data-header-theme="light"
        style={heroBlur.enabled ? heroBlur : undefined}
      >
        {background ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            {background}
          </div>
        ) : null}

        <div className="content-container relative z-10 flex flex-1 flex-col justify-between pb-8 pt-6 md:pb-12 md:pt-12">
          {/* Top hairline meta */}
          <motion.div
            animate="visible"
            className="flex flex-wrap items-center justify-between gap-3 border-b border-border-30 pb-5"
            initial={prefersReducedMotion ? false : 'hidden'}
            variants={revealContainerVariants}
          >
            <motion.p
              className="text-body-xs-regular uppercase tracking-widest text-body-70 md:text-body-s-regular"
              variants={revealItemVariants}
            >
              {content.hero.eyebrow}
            </motion.p>
            <motion.div
              className="flex items-center gap-2 text-body-xs-regular text-title-80 md:text-body-s-regular"
              variants={revealItemVariants}
            >
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-success-main motion-safe:animate-status-blink"
              />
              <span>{content.hero.availabilitySummary}</span>
            </motion.div>
          </motion.div>

          {/* Display title + Odometer */}
          <motion.div
            animate="visible"
            className="my-auto grid items-end gap-8 py-8 md:py-12 lg:grid-cols-12"
            initial={prefersReducedMotion ? false : 'hidden'}
            variants={revealContainerVariants}
          >
            <motion.h1
              className="text-[clamp(3rem,11vw,8.75rem)] font-normal leading-[0.88] tracking-[-0.045em] text-title-100 lg:col-span-8"
              id="services-hero-heading"
              variants={revealItemVariants}
            >
              <span className="block">{content.hero.titleLines[0]}</span>
              <span className="block text-title-80">
                {content.hero.titleLines[1]}
              </span>
            </motion.h1>

            <motion.div
              className="flex flex-col items-start gap-2 lg:col-span-4 lg:items-end lg:text-right"
              variants={revealItemVariants}
            >
              <OdometerFigure
                className="text-title-100"
                unit={content.hero.countUnit}
                value={content.hero.countValue}
              />
              <p className="text-body-s-regular text-body-70">
                {content.hero.countCaption}
              </p>
            </motion.div>
          </motion.div>

          {/* Bottom single-line statement + scroll trigger */}
          <motion.div
            animate="visible"
            className="flex flex-col gap-5 border-t border-border-30 pt-6 md:flex-row md:items-end md:justify-between"
            initial={prefersReducedMotion ? false : 'hidden'}
            variants={revealContainerVariants}
          >
            <motion.p
              className="max-w-lg text-body-l-regular text-title-90 md:text-body-xl-regular"
              variants={revealItemVariants}
            >
              {content.hero.statement}
            </motion.p>

            <motion.button
              className="touch-target inline-flex items-center gap-2 self-start text-body-m-regular text-title-90 transition-opacity hover:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-main md:self-end"
              onClick={() => scrollToElement('services-catalog', 'start')}
              type="button"
              variants={revealItemVariants}
            >
              <span>{content.hero.scrollLabel}</span>
              <ArrowDownIcon aria-hidden="true" className="size-4" />
            </motion.button>
          </motion.div>
        </div>
      </motion.section>

      {/* RISING WHITE CURTAIN */}
      <div
        className="relative z-10 w-full bg-border-10 text-title-100"
        ref={curtainRef}
      >
        {/* 2. MINIMALIST SCROLL-SYNCED SERVICE INDEX */}
        <section
          aria-labelledby="services-catalog-heading"
          className="w-full border-t border-border-30 bg-border-10 py-16 md:py-24 lg:py-32"
          data-header-theme="light"
          id="services-catalog"
        >
          <div className="content-container grid gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Sticky Index Rail */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
              <p className="text-body-xs-regular uppercase tracking-widest text-body-70">
                {content.catalog.eyebrow}
              </p>
              <h2
                className="mt-3 text-h5-bold font-normal leading-tight tracking-tight text-title-100 md:text-h4-bold"
                id="services-catalog-heading"
              >
                {content.catalog.heading}
              </h2>

              <div className="mt-8 hidden lg:block">
                {/* Continuous mechanical vertical digit reel (no wait lag) */}
                <div className="flex items-baseline gap-2">
                  <div
                    aria-live="polite"
                    className="relative h-[4.25rem] w-24 overflow-hidden"
                  >
                    <motion.div
                      animate={{ y: `${-activeIndex * 4.25}rem` }}
                      className="flex flex-col will-change-transform"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : {
                              type: 'spring',
                              stiffness: 240,
                              damping: 28,
                              mass: 0.6,
                            }
                      }
                    >
                      {content.catalog.items.map((item) => (
                        <span
                          className="block h-[4.25rem] text-[4rem] font-normal leading-[4.25rem] tracking-[-0.05em] text-title-100"
                          key={item.id}
                        >
                          {item.index}
                        </span>
                      ))}
                    </motion.div>
                  </div>
                  <span className="text-body-m-regular text-body-60">
                    / {String(content.catalog.items.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Vertical scroll progress locked 1:1 to active row */}
                <div className="relative mt-6 pl-5">
                  <div
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-0 w-px bg-border-30"
                  >
                    <motion.div
                      className="h-full w-full origin-top bg-primary-main"
                      style={{
                        scaleY: prefersReducedMotion
                          ? (activeIndex + 1) / itemCount
                          : smoothCatalogBarProgress,
                      }}
                    />
                  </div>

                  <nav aria-label="Services list">
                    <ul className="flex flex-col gap-1">
                      {content.catalog.items.map((item, idx) => {
                        const isSelected = idx === activeIndex
                        return (
                          <li key={item.id}>
                            <button
                              aria-current={isSelected ? 'true' : undefined}
                              className={cn(
                                'touch-target flex w-full items-center gap-3 rounded-card-sm px-2.5 py-2 text-left text-body-m-regular transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main',
                                isSelected
                                  ? 'text-title-100'
                                  : 'text-body-60 hover:text-title-100',
                              )}
                              onClick={() =>
                                scrollToElement(`service-${item.id}`, 'center')
                              }
                              type="button"
                            >
                              <span className="text-body-xs-regular opacity-75">
                                {item.index}
                              </span>
                              <span>{item.title}</span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </nav>
                </div>
              </div>
            </aside>

            {/* Right Bold-Typography Editorial Chapters (Clean, Line-Free) */}
            <div className="lg:col-span-8">
              {content.catalog.items.map((item, idx) => {
                const isActive = idx === activeIndex

                return (
                  <motion.article
                    animate={prefersReducedMotion ? 'visible' : undefined}
                    className={cn(
                      'group scroll-mt-28 border-b border-border-30 py-10 transition-opacity duration-300 ease-out first:pt-0 last:border-b-0 md:py-16',
                      isActive
                        ? 'opacity-100'
                        : 'lg:opacity-35 lg:hover:opacity-100',
                    )}
                    data-service-id={item.id}
                    id={`service-${item.id}`}
                    initial={prefersReducedMotion ? false : 'hidden'}
                    key={item.id}
                    ref={(node) => registerRowNode(item.id, node)}
                    variants={revealItemVariants}
                    viewport={{ amount: 0.2, once: true }}
                    whileInView={prefersReducedMotion ? undefined : 'visible'}
                  >
                    <span className="text-body-xs-regular tracking-widest text-body-60">
                      {item.index}
                    </span>

                    {/* Oversized Editorial Display Title (Dual-Layer Vertical Wipe) */}
                    <div className="relative mt-3 overflow-hidden">
                      <h3 className="pb-1 text-[clamp(2.25rem,5.2vw,4.5rem)] font-normal leading-[1.12] tracking-[-0.04em] text-title-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                        {item.title}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 block translate-y-full pb-1 text-[clamp(2.25rem,5.2vw,4.5rem)] font-normal leading-[1.12] tracking-[-0.04em] text-title-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 motion-reduce:hidden"
                      >
                        {item.title}
                      </span>
                    </div>

                    {/* Full-Width Subrow: Summary + Right-Aligned Chips */}
                    <div className="mt-4 flex flex-col gap-4 md:mt-5 md:flex-row md:items-center md:justify-between md:gap-8">
                      <p className="max-w-md text-body-l-regular leading-relaxed text-body-70">
                        {item.summary}
                      </p>

                      <ul
                        aria-label={`${item.title} deliverables`}
                        className="flex flex-wrap gap-2 md:justify-end"
                      >
                        {item.tags.map((tag) => (
                          <li
                            className="rounded-full border border-border-30 bg-border-20 px-3 py-1 text-body-xs-regular text-title-90"
                            key={tag}
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.article>
                )
              })}
            </div>
          </div>

          <span className="sr-only">
            Currently viewing {activeService.index} {activeService.title}
          </span>
        </section>

        {/* 3. DARK EDITORIAL BAND — AVAILABILITY (NON-CLICKABLE) & COMPACT WORKFLOW */}
        <section
          aria-labelledby="services-availability-heading"
          className="w-full bg-primary-main py-20 text-border-10 md:py-28 lg:py-32"
          data-header-theme="dark"
          id="services-availability"
        >
          <div className="content-container">
            <motion.div
              animate={prefersReducedMotion ? 'visible' : undefined}
              initial={prefersReducedMotion ? false : 'hidden'}
              variants={revealContainerVariants}
              viewport={{ amount: 0.18, once: true }}
              whileInView={prefersReducedMotion ? undefined : 'visible'}
            >
              <motion.div variants={revealItemVariants}>
                <p className="text-body-xs-regular uppercase tracking-widest text-disable-50">
                  {content.availability.eyebrow}
                </p>
                <h2
                  className="mt-3 text-[clamp(2rem,4.5vw,3.5rem)] font-normal leading-[1.04] tracking-[-0.03em] text-border-10"
                  id="services-availability-heading"
                >
                  {content.availability.heading}
                </h2>
              </motion.div>

              {/* 4 Clean Non-Clickable Availability Cards */}
              <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-4">
                {content.availability.options.map((option) => (
                  <motion.article
                    className="flex flex-col justify-between rounded-card-md border border-title-80/50 p-5 transition-colors duration-300 hover:border-border-10/40 md:p-6"
                    key={option.id}
                    variants={revealItemVariants}
                  >
                    <span className="text-body-xs-regular tracking-widest text-disable-50">
                      {option.index}
                    </span>

                    <div className="mt-8">
                      <h3 className="text-h6-bold font-normal tracking-tight text-border-10">
                        {option.label}
                      </h3>
                      <p className="mt-1.5 text-body-s-regular text-disable-50">
                        {option.note}
                      </p>
                    </div>
                  </motion.article>
                ))}
              </div>
            </motion.div>

            {/* Compact 4-Step Scroll-Scrubbed Workflow Strip */}
            <div
              className="mt-16 pt-12 md:mt-24 md:pt-16"
              id="services-workflow"
              ref={workflowTrackRef}
            >
              <p className="text-body-xs-regular uppercase tracking-widest text-disable-50">
                {content.process.eyebrow}
              </p>

              <div
                aria-hidden="true"
                className="relative mt-5 h-px w-full bg-title-80/50"
              >
                <motion.div
                  className="h-full w-full origin-left bg-border-10"
                  style={{
                    scaleX: prefersReducedMotion ? 1 : smoothWorkflowProgress,
                  }}
                />
              </div>

              <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {content.process.steps.map((step) => (
                  <li className="flex flex-col gap-1.5" key={step.index}>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-body-xs-regular text-disable-50">
                        {step.index}
                      </span>
                      <span className="text-h7-bold font-normal text-border-10">
                        {step.title}
                      </span>
                    </div>
                    <p className="text-body-s-regular text-disable-50">
                      {step.note}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 4. LIGHT EDITORIAL FAQ ACCORDION */}
        <section
          aria-labelledby="services-faq-heading"
          className="w-full bg-border-10 py-16 text-title-100 md:py-24 lg:py-32"
          data-header-theme="light"
          id="services-faq"
        >
          <div className="content-container grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="text-body-xs-regular uppercase tracking-widest text-body-70">
                {content.faq.eyebrow}
              </p>
              <h2
                className="mt-3 text-h5-bold font-normal leading-snug tracking-tight text-title-100"
                id="services-faq-heading"
              >
                {content.faq.heading}
              </h2>
            </div>

            <div className="border-t border-border-30 lg:col-span-8">
              {content.faq.items.map((faq) => {
                const isExpanded = expandedFaqId === faq.id

                return (
                  <div className="border-b border-border-30" key={faq.id}>
                    <button
                      aria-controls={`services-faq-panel-${faq.id}`}
                      aria-expanded={isExpanded}
                      className={cn(
                        'group touch-target flex w-full items-center justify-between gap-4 px-3 py-5 text-left transition-colors duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main md:px-5 md:py-6',
                        isExpanded
                          ? 'bg-primary-main text-border-10'
                          : 'bg-transparent text-title-100 hover:bg-primary-main hover:text-border-10',
                      )}
                      onClick={() =>
                        setExpandedFaqId((curr) =>
                          curr === faq.id ? null : faq.id,
                        )
                      }
                      type="button"
                    >
                      <span className="text-body-l-regular md:text-body-xl-regular">
                        {faq.question}
                      </span>
                      <ChevronDownIcon
                        aria-hidden="true"
                        className={cn(
                          'size-4 shrink-0 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
                          isExpanded && 'rotate-180',
                        )}
                      />
                    </button>

                    <div
                      aria-hidden={!isExpanded}
                      className={cn(
                        'grid bg-border-20/70 transition-[grid-template-rows] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                      )}
                      id={`services-faq-panel-${faq.id}`}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <div
                          className={cn(
                            'px-4 py-6 transition-[opacity,transform] ease-out md:px-6 md:py-7',
                            isExpanded
                              ? cn(
                                  'translate-y-0 opacity-100 duration-400',
                                  !prefersReducedMotion && 'delay-75',
                                )
                              : '-translate-y-1 opacity-0 duration-200',
                          )}
                        >
                          <p className="max-w-prose text-body-l-regular leading-relaxed text-title-90">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
