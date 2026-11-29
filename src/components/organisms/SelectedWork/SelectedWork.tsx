import { ArrowUpRightIcon } from '@heroicons/react/24/outline'
import { motion } from 'motion/react'
import type { MouseEvent } from 'react'

import { SectionHeader } from '@/components/molecules/SectionHeader'
import type { WorkItem } from '@/data/work'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useSplashComplete } from '@/hooks/useSplashComplete'
import { revealContainerVariants, revealItemVariants } from '@/lib/motion'
import { getAppHref, navigateTo } from '@/lib/navigation'
import { cn } from '@/lib/utils'

export interface SelectedWorkProps {
  projects: WorkItem[]
}

export function SelectedWork({ projects }: SelectedWorkProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const splashComplete = useSplashComplete()

  const handleProjectClick = (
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

  return (
    <motion.section
      aria-labelledby="selected-work-title"
      className="content-container pb-20 pt-12 md:pb-24 md:pt-16 lg:pb-32 lg:pt-20"
      id="work"
      key={splashComplete ? 'splash-complete' : 'splash-pending'}
      animate={prefersReducedMotion ? 'visible' : undefined}
      initial={prefersReducedMotion ? false : 'hidden'}
      variants={revealContainerVariants}
      viewport={{ amount: 0.12, once: false }}
      whileInView={
        splashComplete && !prefersReducedMotion ? 'visible' : undefined
      }
    >
      <SectionHeader
        eyebrow="02 - Turning complexity into experiences that feel clear and useful."
        heading="Selected work."
        headingAs="h2"
        headingId="selected-work-title"
        seeAllHref="/work"
      />

      <div className="mt-10 md:mt-14 lg:mt-16">
        {projects.map((project, index) => {
          const targetHref = project.href ?? '/work'

          return (
            <motion.article
              className="border-y border-border-30 py-8 md:py-10 lg:py-12"
              key={project.id}
              variants={revealItemVariants}
            >
              <a
                aria-label={`${project.title}, ${project.statusLabel}`}
                className="group grid grid-cols-1 items-stretch gap-7 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-main md:gap-9 lg:grid-cols-12 lg:gap-10"
                href={getAppHref(targetHref)}
                onClick={(event) => handleProjectClick(event, targetHref)}
              >
                {/* Left: Work-page 16:9 Editorial Visual Plate */}
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-card-lg border border-border-30 bg-border-10 lg:col-span-7">
                  {project.imageSrc ? (
                    <img
                      alt={project.imageAlt}
                      className="block size-full scale-[1.03] object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-[1.03]"
                      decoding="async"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      src={project.imageSrc}
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center bg-primary-main p-6 text-border-10">
                      <span className="text-h5-bold font-normal">
                        {project.title}
                      </span>
                    </div>
                  )}

                  {/* Corner index & status pills matching /work */}
                  <div className="pointer-events-none absolute top-3 right-3 left-3 z-10 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-border-30/80 bg-border-10/90 px-2.5 py-1 text-body-xs-regular tracking-wide text-title-100 backdrop-blur-header">
                      {project.index}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-1 text-body-xs-regular tracking-wide backdrop-blur-header',
                        project.hasCaseStudy
                          ? 'bg-primary-main/90 text-border-10'
                          : 'border border-border-30/80 bg-border-10/90 text-title-90',
                      )}
                    >
                      {project.statusLabel}
                    </span>
                  </div>
                </div>

                {/* Right: Editorial Details Matching /work */}
                <div className="flex min-w-0 flex-col justify-between gap-6 lg:col-span-5">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      {/* Dual-layer vertical text-wipe title */}
                      <div className="relative overflow-hidden">
                        <h3 className="text-[clamp(1.5rem,2.8vw,2.25rem)] font-normal leading-tight tracking-[-0.03em] text-title-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                          {project.title}
                        </h3>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 block translate-y-full text-[clamp(1.5rem,2.8vw,2.25rem)] font-normal leading-tight tracking-[-0.03em] text-title-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 motion-reduce:hidden"
                        >
                          {project.title}
                        </span>
                      </div>

                      <span
                        aria-hidden="true"
                        className="mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border-30 text-title-100 transition-[background-color,border-color,color,transform] duration-300 ease-out group-hover:border-primary-main group-hover:bg-primary-main group-hover:text-border-10"
                      >
                        <ArrowUpRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>

                    <p className="mt-4 max-w-prose text-body-m-regular leading-relaxed text-body-70 md:text-body-l-regular">
                      {project.summary}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {project.deliverables.map((deliverable) => (
                        <span
                          className="rounded-full border border-border-30 bg-border-20 px-3 py-1 text-body-xs-regular text-title-90"
                          key={deliverable}
                        >
                          {deliverable}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Bottom hairline metric & metadata */}
                  <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border-30 pt-5">
                    {project.metric ? (
                      <div>
                        <p className="text-[clamp(1.375rem,2.2vw,1.875rem)] font-normal leading-none tracking-[-0.03em] text-title-100">
                          {project.metric.value}
                        </p>
                        <p className="mt-1.5 text-body-xs-regular uppercase tracking-wider text-body-60">
                          {project.metric.label}
                        </p>
                      </div>
                    ) : (
                      <span className="text-body-s-regular text-body-60">
                        {project.role}
                      </span>
                    )}

                    <div className="flex items-center gap-2.5 text-body-xs-regular text-body-60 md:text-body-s-regular">
                      <span>{project.category}</span>
                      <span
                        aria-hidden="true"
                        className="size-1 rounded-full bg-disable-50"
                      />
                      <span>{project.year}</span>
                    </div>
                  </div>
                </div>
              </a>
            </motion.article>
          )
        })}
      </div>
    </motion.section>
  )
}
