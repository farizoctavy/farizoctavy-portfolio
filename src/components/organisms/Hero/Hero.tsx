import {
  lazy,
  Suspense,
  useState,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { motion, type MotionValue } from 'motion/react'

import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Heading } from '@/components/atoms/Heading'
import { Icon } from '@/components/atoms/Icon'
import { RollingText } from '@/components/atoms/RollingText'
import { CvPreviewDialog } from '@/components/molecules/CvPreviewDialog'
import { ScrollFloatText } from '@/components/molecules/ScrollFloatText'
import { Text } from '@/components/atoms/Text'
import type { HeroContent } from '@/data/hero'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useRollingText } from '@/hooks/useRollingText'
import { useSplashComplete } from '@/hooks/useSplashComplete'
import {
  revealContainerVariants,
  revealItemVariants,
} from '@/lib/motion'
import { scrollToElement, scrollToTop } from '@/lib/scroll'
import { cn } from '@/lib/utils'

const RotatingText = lazy(() => import('@/components/vendor/reactbits/RotatingText'))

export interface HeroProps {
  background?: ReactNode
  content: HeroContent
  scrollEffect?: {
    filter: MotionValue<string>
    opacity: MotionValue<number>
  }
}

export function Hero({ background, content, scrollEffect }: HeroProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const splashComplete = useSplashComplete()
  const workRoll = useRollingText()
  const cvRoll = useRollingText()
  const [isCvOpen, setIsCvOpen] = useState(false)

  const handleWorkClick = (event: MouseEvent<HTMLElement>) => {
    const href = content.actions.work.href
    if (!href.startsWith('#')) {
      return
    }
    event.preventDefault()
    scrollToElement(href.slice(1), { prefersReducedMotion })
  }

  const ensureHeroVisibleOnFocus = () => {
    if (window.scrollY > 0) {
      scrollToTop(prefersReducedMotion)
    }
  }

  const handleWorkPointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'touch') {
      workRoll.play()
    }
  }

  const handleWorkFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.matches(':focus-visible')) {
      ensureHeroVisibleOnFocus()
      workRoll.play()
    }
  }

  const handleCvPointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'touch') {
      cvRoll.play()
    }
  }

  const handleCvFocus = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.matches(':focus-visible')) {
      ensureHeroVisibleOnFocus()
      cvRoll.play()
    }
  }

  return (
    <motion.section
      aria-labelledby="hero-title"
      className={cn(
        'sticky top-0 z-0 flex h-svh min-h-[34rem] w-full flex-col overflow-hidden bg-border-10 pt-[var(--main-padding-top)] lg:pt-[var(--main-padding-top-lg)]',
        !splashComplete && 'invisible',
      )}
      style={scrollEffect}
    >
      {background}

      <motion.div
        animate={
          prefersReducedMotion || splashComplete ? 'visible' : 'hidden'
        }
        className="content-container relative -top-6 z-10 flex flex-1 flex-col items-center justify-center py-12 text-center md:top-0 md:py-16 lg:py-20"
        initial={prefersReducedMotion ? false : 'hidden'}
        key={splashComplete ? 'splash-complete' : 'splash-pending'}
        variants={revealContainerVariants}
      >
      <motion.div variants={revealItemVariants}>
        <Badge
          className="bg-border-10/45 bg-linear-to-b from-border-10/90 via-primary-surface/55 to-border-10/60 shadow-glass backdrop-blur-header backdrop-saturate-150"
          dot
        >
          {content.badge}
        </Badge>
      </motion.div>

      <Heading
        ariaLabel={`${content.greeting} ${content.name} as a ${content.role}`}
        as="h1"
        className="sr-only"
        id="hero-title"
      >{`${content.greeting} ${content.name} as a ${content.role}`}
      </Heading>
      <motion.div
        aria-hidden="true"
        className="hero-heading mt-2 flex w-full flex-col items-center font-rounded text-title-100 lg:mt-8"
        variants={revealItemVariants}
      >
        <ScrollFloatText
          containerClassName="m-0 w-full lg:whitespace-nowrap"
          textClassName="hero-heading m-0 w-full"
        >
          {`${content.greeting} ${content.name}`}
        </ScrollFloatText>
        <ScrollFloatText
          containerClassName="m-0 mt-2 w-full"
          textClassName="hero-heading m-0 w-full"
        >
          <span className="hero-role-line flex max-w-full flex-wrap items-baseline justify-center">
            <span>as a</span>
            <span className="hero-role-box inline-flex max-w-[var(--hero-role-max-width)] shrink-0 rounded-none bg-primary-main text-border-10 font-bold whitespace-nowrap">
              <Suspense fallback={content.roles[0]}>
                <RotatingText
                  auto={!prefersReducedMotion}
                  direction="up"
                  effect="slide"
                  highlight
                  highlightColor="transparent"
                  mainClassName="whitespace-nowrap"
                  rotationInterval={2800}
                  splitBy="characters"
                  texts={content.roles}
                />
              </Suspense>
            </span>
          </span>
        </ScrollFloatText>
      </motion.div>

      <motion.div className="hero-subtext mt-2 lg:mt-8" variants={revealItemVariants}>
        <Text className="text-body-xl-regular text-body-60 md:text-[1.25rem]">
          {content.subtext}
        </Text>
      </motion.div>

      <motion.div
        className="mt-8 flex w-full flex-col items-center gap-3 min-[30rem]:flex-row min-[30rem]:justify-center min-[30rem]:gap-4"
        variants={revealItemVariants}
      >
        <Button
          className="hero-action hero-mobile-action hover:bg-primary-main focus-visible:bg-primary-main"
          href={content.actions.work.href}
          onClick={handleWorkClick}
          onFocus={handleWorkFocus}
          onPointerEnter={handleWorkPointerEnter}
          rightIcon={<Icon className="size-4" name="arrow-right" />}
          variant="solid"
        >
          <RollingText
            isPlaying={workRoll.isPlaying}
            onAnimationComplete={workRoll.complete}
          >
            {content.actions.work.label}
          </RollingText>
        </Button>
        <Button
          className="hero-action hero-mobile-action"
          fillOnHover
          onClick={() => setIsCvOpen(true)}
          onFocus={handleCvFocus}
          onPointerEnter={handleCvPointerEnter}
          rightIcon={<Icon className="size-4" name="download" />}
        >
          <RollingText
            isPlaying={cvRoll.isPlaying}
            onAnimationComplete={cvRoll.complete}
          >
            {content.actions.cv.label}
          </RollingText>
        </Button>
      </motion.div>
      </motion.div>

      <CvPreviewDialog
        content={content.actions.cv}
        onClose={() => setIsCvOpen(false)}
        open={isCvOpen}
      />
    </motion.section>
  )
}
