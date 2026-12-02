import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'

import { SplashScreen } from '@/components/organisms/SplashScreen'
import { useCurrentPath } from '@/hooks/useCurrentPath'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { SPLASH_COMPLETE_EVENT } from '@/hooks/useSplashComplete'
import { useSplashTrigger } from '@/hooks/useSplashTrigger'
import { registerLenis } from '@/lib/scroll'

const Home = lazy(() =>
  import('@/pages/Home').then((m) => ({ default: m.Home })),
)
const Work = lazy(() =>
  import('@/pages/Work').then((m) => ({ default: m.Work })),
)
const Services = lazy(() =>
  import('@/pages/Services').then((m) => ({ default: m.Services })),
)
const About = lazy(() =>
  import('@/pages/About').then((m) => ({ default: m.About })),
)
const MyInterest = lazy(() =>
  import('@/pages/MyInterest').then((m) => ({ default: m.MyInterest })),
)
const ProjectDetail = lazy(() =>
  import('@/pages/ProjectDetail').then((m) => ({ default: m.ProjectDetail })),
)
const UnderDevelopmentPage = lazy(() =>
  import('@/pages/UnderDevelopment').then((m) => ({
    default: m.UnderDevelopmentPage,
  })),
)

gsap.registerPlugin(ScrollTrigger)

const routeFallback = <div aria-busy="true" className="min-h-dvh bg-border-10" />

export function App() {
  const pathname = useCurrentPath()
  const prefersReducedMotion = usePrefersReducedMotion()
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  const isHome = normalizedPath === '/'
  const workSlug = normalizedPath.startsWith('/work/')
    ? normalizedPath.slice('/work/'.length)
    : null
  const lenisRef = useRef<Lenis | null>(null)
  const { complete, shouldPlay } = useSplashTrigger(isHome)

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual'
    lenisRef.current?.scrollTo(0, { immediate: true, force: true })
    window.scrollTo(0, 0)

    const rafId = window.requestAnimationFrame(() => {
      lenisRef.current?.resize()
      ScrollTrigger.refresh()
    })

    return () => window.cancelAnimationFrame(rafId)
  }, [pathname])

  useEffect(() => {
    if (prefersReducedMotion) {
      registerLenis(null)
      return
    }

    const lenis = new Lenis({
      autoRaf: false,
      stopInertiaOnNavigate: true,
    })

    lenisRef.current = lenis
    registerLenis(lenis)
    const removeScrollListener = lenis.on('scroll', () =>
      ScrollTrigger.update(),
    )
    const raf = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      removeScrollListener()
      registerLenis(null)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  useEffect(() => {
    if (shouldPlay) {
      document.documentElement.dataset.splashRun = 'true'
      delete document.documentElement.dataset.splashComplete
    } else {
      document.documentElement.dataset.splashComplete = 'true'
      if (!isHome) {
        delete document.documentElement.dataset.splashRun
      }
    }

    window.dispatchEvent(new Event(SPLASH_COMPLETE_EVENT))
  }, [isHome, shouldPlay])

  const renderPage = () => {
    if (workSlug) {
      return <ProjectDetail slug={workSlug} />
    }
    if (normalizedPath === '/') {
      return <Home />
    }
    if (normalizedPath === '/work') {
      return <Work />
    }
    if (normalizedPath === '/services') {
      return <Services />
    }
    if (normalizedPath === '/about') {
      return <About />
    }
    if (normalizedPath === '/my-interest') {
      return <MyInterest />
    }
    return <UnderDevelopmentPage pageName="404" />
  }

  return (
    <>
      {isHome && shouldPlay && <SplashScreen onComplete={complete} />}
      <Suspense fallback={routeFallback}>{renderPage()}</Suspense>
    </>
  )
}
