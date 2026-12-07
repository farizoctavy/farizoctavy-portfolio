import { useEffect, useRef, useState } from 'react'

import { Background } from '@/components/organisms/Background'
import { BackgroundSection } from '@/components/organisms/BackgroundSection'
import { Header } from '@/components/organisms/Header'
import { Hero } from '@/components/organisms/Hero'
import { ProfileExperience } from '@/components/organisms/ProfileExperience'
import { SelectedWork } from '@/components/organisms/SelectedWork'
import { MainLayout } from '@/components/templates/MainLayout'
import { backgroundContent } from '@/data/background'
import { heroContent } from '@/data/hero'
import { navContent } from '@/data/nav'
import { profileContent } from '@/data/profile'
import { workContent } from '@/data/work'
import { useSplashComplete } from '@/hooks/useSplashComplete'
import { useScrollBlur } from '@/hooks/useScrollBlur'
import { cn } from '@/lib/utils'

export function Home() {
  const splashComplete = useSplashComplete()
  const curtainRef = useRef<HTMLDivElement>(null)
  const heroBlur = useScrollBlur(curtainRef)
  const [isHeroCovered, setIsHeroCovered] = useState(false)

  useEffect(() => {
    const updateHeroCoverage = () => {
      const curtain = curtainRef.current
      if (!curtain) {
        return
      }

      setIsHeroCovered(curtain.getBoundingClientRect().top <= 0)
    }

    updateHeroCoverage()
    window.addEventListener('scroll', updateHeroCoverage, { passive: true })
    window.addEventListener('resize', updateHeroCoverage, { passive: true })

    return () => {
      window.removeEventListener('scroll', updateHeroCoverage)
      window.removeEventListener('resize', updateHeroCoverage)
    }
  }, [])

  return (
    <div
      aria-hidden={!splashComplete}
      className={cn(!splashComplete && 'invisible')}
    >
      <MainLayout
        bleedTop
        header={<Header content={navContent} />}
        showBackground={false}
      >
        <div className="relative w-full">
          <Hero
            scrollEffect={heroBlur.enabled ? heroBlur : undefined}
            background={
              <Background paused={isHeroCovered} positioning="absolute" />
            }
            content={heroContent}
          />
          <div
            className="relative z-10 w-full bg-border-10"
            ref={curtainRef}
          >
            <ProfileExperience content={profileContent} />
            <SelectedWork projects={workContent.items.slice(0, 1)} />
            <BackgroundSection content={backgroundContent} />
          </div>
        </div>
      </MainLayout>
    </div>
  )
}
