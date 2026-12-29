import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useChatDrawer } from './hooks/useChatDrawer'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { isAfterglow } from './design'
import ClassicNavbar from './components/ClassicNavbar'
import ClassicHero from './components/ClassicHero'
import Skills from './components/Skills'
import About from './components/About'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Certifications from './components/Certifications'
import Contact from './components/Contact'
import Footer from './components/Footer'
import ResumeView from './components/ResumeView'
import Terminal from './components/Terminal'

const HomelabMap = lazy(() => import('./components/HomelabMap'))
const AfterglowPage = lazy(() => import('./afterglow/AfterglowPage'))

export default function App() {
  const afterglow = isAfterglow()
  const [isResumeOpen, setIsResumeOpen] = useState(false)
  const [isTerminalOpen, setIsTerminalOpen] = useState(false)

  const chatTakesScreen = useChatDrawer(isTerminalOpen)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isResumeOpen && e.ctrlKey && e.key === '\\') {
        e.preventDefault()
        setIsTerminalOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isResumeOpen])

  // Fix for ScrollTrigger not firing on programmatic scrollIntoView
  useEffect(() => {
    // Hero refreshes after fonts/layout settle, before starting its intro.
    const handleScroll = () => ScrollTrigger.update()
    document.body.addEventListener('scroll', handleScroll, { passive: true })
    return () => document.body.removeEventListener('scroll', handleScroll)
  }, [])

  // <body> is the scroller, but GSAP treats it as the viewport: every refresh
  // (a window resize included) also scrolls the clipped <html>, which pushes
  // the whole page out of view. Put <html> back after each refresh.
  useEffect(() => {
    const resetRoot = () => document.documentElement.scrollTo({ top: 0, behavior: 'instant' })
    ScrollTrigger.addEventListener('refresh', resetRoot)
    return () => ScrollTrigger.removeEventListener('refresh', resetRoot)
  }, [])

  const openResume  = useCallback(() => setIsResumeOpen(true),  [])
  const closeResume = useCallback(() => setIsResumeOpen(false), [])

  const closeTerminal = useCallback(() => setIsTerminalOpen(false), [])

  const toggleTerminal = useCallback(event => {
    event.stopPropagation()
    setIsTerminalOpen(open => !open)
  }, [])

  // Keep the animated page mounted when chat opens or closes.
  const page = useMemo(() => afterglow ? (
    <Suspense fallback={<div className="min-h-screen" />}>
      <AfterglowPage onOpenResume={openResume} onToggleTerminal={toggleTerminal} />
    </Suspense>
  ) : (
    <>
      {/* Site navigation */}
      <ClassicNavbar onOpenResume={openResume} onToggleTerminal={toggleTerminal} />

      {/* Page sections */}
      <ClassicHero onOpenResume={openResume} onToggleTerminal={toggleTerminal} />
      <About />
      <Experience />
      <Skills />
      <Suspense fallback={<section id="homelab" aria-label="Loading homelab map" style={{ minHeight: 1100 }} />}>
        <HomelabMap />
      </Suspense>
      <Projects />
      <Certifications />
      <Contact />
      <Footer />
    </>
  ), [afterglow, openResume, toggleTerminal])

  return (
    <div className="min-h-screen text-white font-body overflow-x-clip">

      <div className="page-shell w-full" inert={isResumeOpen || chatTakesScreen} onClick={closeTerminal}>
        {page}
      </div>

      {/* Chat drawer */}
      <Terminal isOpen={isTerminalOpen} modal={chatTakesScreen} onClose={closeTerminal} />

      {/* Dynamic resume modal — rendered on demand */}
      {isResumeOpen && <ResumeView onClose={closeResume} />}
    </div>
  )
}
