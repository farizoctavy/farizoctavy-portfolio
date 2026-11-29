import { useEffect, useRef } from 'react'

import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import type { WorkItem } from '@/data/work'
import { pauseSmoothScroll, resumeSmoothScroll } from '@/lib/scroll'
import { cn } from '@/lib/utils'

export function WorkTypographicCover({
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
            compact ? 'text-h6-bold' : 'text-[clamp(2rem,4.5vw,3.75rem)]',
          )}
        >
          <span className="block">{item.titleLines[0]}</span>
          <span className="block text-disable-40">{item.titleLines[1]}</span>
        </p>
      </div>
    </div>
  )
}

export interface WorkPreviewDialogProps {
  item: WorkItem | null
  onClose: () => void
}

export function WorkPreviewDialog({ item, onClose }: WorkPreviewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (item) {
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
  }, [item])

  return (
    <dialog
      aria-labelledby="work-preview-title"
      className="m-auto max-h-[90dvh] w-[min(calc(100vw-2rem),46rem)] flex-col overflow-hidden rounded-card-md border border-border-30 bg-border-10 p-0 text-title-100 shadow-soft backdrop:bg-primary-main/55 backdrop:backdrop-blur-xs open:flex"
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose()
        }
      }}
      ref={dialogRef}
    >
      {item && (
        <>
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border-30 bg-border-10 px-6 py-4 md:px-8 md:py-5">
            <div>
              <p className="text-body-xs-regular uppercase tracking-widest text-body-70">
                {item.index} · {item.category} · {item.year}
              </p>
              <h2
                className="mt-1 text-[clamp(1.375rem,2.6vw,2rem)] font-normal leading-tight tracking-[-0.03em] text-title-100"
                id="work-preview-title"
              >
                {item.title}
              </h2>
            </div>

            <button
              aria-label="Close project preview"
              className="touch-target inline-flex items-center justify-center rounded-full border border-border-30 text-title-100 transition-colors hover:border-primary-main hover:bg-primary-main hover:text-border-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main"
              onClick={onClose}
              type="button"
            >
              <Icon className="size-4" name="close" />
            </button>
          </div>

          <div
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-5 md:px-8 md:py-6"
            data-lenis-prevent
          >
            <div className="aspect-[16/9] w-full overflow-hidden rounded-card-md border border-border-30 bg-border-10">
              {item.imageSrc ? (
                <img
                  alt={item.imageAlt}
                  className="size-full scale-[1.03] object-cover object-center"
                  decoding="async"
                  height={507}
                  src={item.imageSrc}
                  width={900}
                />
              ) : (
                <WorkTypographicCover item={item} />
              )}
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-border-30 py-3.5 sm:grid-cols-3">
              <div>
                <dt className="text-body-xs-regular uppercase tracking-wider text-body-70">
                  Client
                </dt>
                <dd className="mt-1 text-body-m-regular text-title-100">
                  {item.client}
                </dd>
              </div>
              <div>
                <dt className="text-body-xs-regular uppercase tracking-wider text-body-70">
                  Role
                </dt>
                <dd className="mt-1 text-body-m-regular text-title-100">
                  {item.role}
                </dd>
              </div>
              <div>
                <dt className="text-body-xs-regular uppercase tracking-wider text-body-70">
                  Status
                </dt>
                <dd className="mt-1 text-body-m-regular text-title-100">
                  {item.statusLabel}
                </dd>
              </div>
            </dl>

            <p className="mt-5 text-body-m-regular leading-relaxed text-title-90 md:text-body-l-regular">
              {item.overview}
            </p>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="text-body-xs-regular uppercase tracking-widest text-body-70">
                  Highlights
                </h3>
                <ul className="mt-2.5 flex flex-col gap-2">
                  {item.highlights.map((highlight) => (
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
                <h3 className="text-body-xs-regular uppercase tracking-widest text-body-70">
                  Deliverables
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {item.deliverables.map((deliverable) => (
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

          <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-border-30 bg-border-10 px-6 py-4 md:px-8">
            <p className="text-body-s-regular text-body-70">
              Full case study coming soon.
            </p>
            <Button onClick={onClose} variant="outline">
              Close preview
            </Button>
          </div>
        </>
      )}
    </dialog>
  )
}
