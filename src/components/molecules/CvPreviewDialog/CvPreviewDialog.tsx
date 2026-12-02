import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'

import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { RollingText } from '@/components/atoms/RollingText'
import type { HeroCvAction } from '@/data/hero'
import { useRollingText } from '@/hooks/useRollingText'
import { pauseSmoothScroll, resumeSmoothScroll } from '@/lib/scroll'
import { cn } from '@/lib/utils'

export interface CvPreviewDialogProps {
  content: HeroCvAction
  onClose: () => void
  open: boolean
}

const isPointerOutsideDialog = (
  event: PointerEvent,
  dialog: HTMLDialogElement,
) => {
  const rect = dialog.getBoundingClientRect()
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
}

export function CvPreviewDialog({
  content,
  onClose,
  open,
}: CvPreviewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [isPreviewLoaded, setIsPreviewLoaded] = useState(false)
  const openDriveRoll = useRollingText()
  const downloadRoll = useRollingText()

  const handleOpenDrivePointerEnter = (
    event: ReactPointerEvent<HTMLElement>,
  ) => {
    if (event.pointerType !== 'touch') {
      openDriveRoll.play()
    }
  }

  const handleOpenDriveFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.matches(':focus-visible')) {
      openDriveRoll.play()
    }
  }

  const handleDownloadPointerEnter = (
    event: ReactPointerEvent<HTMLElement>,
  ) => {
    if (event.pointerType !== 'touch') {
      downloadRoll.play()
    }
  }

  const handleDownloadFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.matches(':focus-visible')) {
      downloadRoll.play()
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) {
      return
    }

    if (open) {
      setIsPreviewLoaded(false)
      if (!dialog.open) {
        dialog.showModal()
      }
      pauseSmoothScroll()

      return () => {
        resumeSmoothScroll()
      }
    }

    if (dialog.open) {
      dialog.close()
    }
  }, [open])

  // Fallback light-dismiss for browsers without native <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) {
      return
    }

    let pressedOutside = false

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isPointerOutsideDialog(event, dialog)
    }

    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isPointerOutsideDialog(event, dialog)) {
        dialog.close()
      }
      pressedOutside = false
    }

    dialog.addEventListener('pointerdown', handlePointerDown)
    dialog.addEventListener('pointerup', handlePointerUp)

    return () => {
      dialog.removeEventListener('pointerdown', handlePointerDown)
      dialog.removeEventListener('pointerup', handlePointerUp)
    }
  }, [])

  const handleNativeClose = () => {
    const dialog = dialogRef.current
    if (dialog) {
      dialog.returnValue = ''
    }
    onClose()
  }

  return (
    <dialog
      aria-labelledby={titleId}
      className="m-auto h-[min(90dvh,56rem)] max-h-[92dvh] w-[min(calc(100vw-1.5rem),54rem)] flex-col overflow-hidden rounded-card-md border border-border-30 bg-border-10 p-0 text-left text-title-100 shadow-soft backdrop:bg-primary-main/55 backdrop:backdrop-blur-xs open:flex"
      onClose={handleNativeClose}
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      {open && (
        <>
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border-30 bg-border-10 px-5 py-4 md:px-7 md:py-5">
            <div className="min-w-0">
              <p className="text-body-xs-regular uppercase tracking-widest text-body-70">
                {content.dialogEyebrow}
              </p>
              <h1
                className="mt-1 text-[clamp(1.25rem,2.4vw,1.75rem)] font-normal leading-tight tracking-[-0.03em] text-title-100"
                id={titleId}
              >
                {content.dialogTitle}
              </h1>
            </div>

            <button
              aria-label="Close CV preview"
              className="touch-target inline-flex shrink-0 items-center justify-center rounded-full border border-border-30 text-title-100 transition-colors hover:border-primary-main hover:bg-primary-main hover:text-border-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-main"
              onClick={() => dialogRef.current?.close()}
              type="button"
            >
              <Icon className="size-4" name="close" />
            </button>
          </div>

          <div
            className="relative min-h-0 flex-1 bg-border-20 p-3 sm:p-4 md:p-5"
            data-lenis-prevent
          >
            <div className="relative size-full overflow-hidden rounded-card-sm border border-border-30 bg-border-10">
              {!isPreviewLoaded && (
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center"
                >
                  <span
                    aria-hidden="true"
                    className="size-5 rounded-full border-2 border-border-30 border-t-primary-main motion-safe:animate-spin"
                  />
                  <p className="text-body-s-regular text-body-70">
                    Loading CV preview…
                  </p>
                </div>
              )}

              <iframe
                allow="autoplay"
                className={cn(
                  'size-full border-0 transition-opacity duration-300',
                  isPreviewLoaded ? 'opacity-100' : 'opacity-0',
                )}
                onLoad={() => setIsPreviewLoaded(true)}
                src={content.previewHref}
                title={content.dialogTitle}
              />
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-border-30 bg-border-10 px-5 py-4 md:px-7">
            <p className="text-body-s-regular text-body-70">
              {content.dialogNote}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                external
                fillOnHover
                href={content.viewHref}
                onFocus={handleOpenDriveFocus}
                onPointerEnter={handleOpenDrivePointerEnter}
                rightIcon={<Icon className="size-4" name="arrow-up-right" />}
                variant="outline"
              >
                <RollingText
                  isPlaying={openDriveRoll.isPlaying}
                  onAnimationComplete={openDriveRoll.complete}
                >
                  {content.openExternalLabel}
                </RollingText>
              </Button>
              <Button
                autoFocus
                className="hover:bg-primary-main focus-visible:bg-primary-main"
                external
                href={content.downloadHref}
                onFocus={handleDownloadFocus}
                onPointerEnter={handleDownloadPointerEnter}
                rightIcon={<Icon className="size-4" name="download" />}
                variant="solid"
              >
                <RollingText
                  isPlaying={downloadRoll.isPlaying}
                  onAnimationComplete={downloadRoll.complete}
                >
                  {content.downloadActionLabel}
                </RollingText>
              </Button>
            </div>
          </div>
        </>
      )}
    </dialog>
  )
}
