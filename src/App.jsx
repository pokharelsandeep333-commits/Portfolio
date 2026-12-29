import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useChatDrawer } from './hooks/useChatDrawer'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { isAfterglow } from './design'
import { findPage } from './data/pages'
import { useSiteNavigation } from './hooks/useSiteNavigation'
import ClassicNavbar from './components/ClassicNavbar'
import ClassicHero from './components/ClassicHero'
import AfterglowNavbar from './components/Navbar'
import AfterglowHero from './components/Hero'
import Skills from './components/Skills'
import About from './components/About'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Certifications from './components/Certifications'
import Contact from './components/Contact'
import Footer from './components/Footer'
import CaseStudy from './components/CaseStudy'
import ResumeView from './components/ResumeView'
import Terminal from './components/Terminal'

const loadHomelabMap = () => import('./components/HomelabMap')
const HomelabMap = lazy(loadHomelabMap)

// The home page and three project pages: the address picks one.
export default function App() {
  const project = findPage(useSiteNavigation())
  const afterglow = isAfterglow()
  const Navbar = afterglow ? AfterglowNavbar : ClassicNavbar
  const Hero = afterglow ? AfterglowHero : ClassicHero
  const [isResumeOpen, setIsResumeOpen] = useState(false)
  const [isTerminalOpen, setIsTerminalOpen] = useState(false)

  const chatTakesScreen = useChatDrawer(isTerminalOpen)

  // Have the map ready before a visitor goes from a project page to the home page.
  useEffect(() => { if (project) loadHomelabMap() }, [project])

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
  const page = useMemo(() => project ? (
    <>
      <Navbar key="page" project={project} onOpenResume={openResume} onToggleTerminal={toggleTerminal} />
      <CaseStudy key={project.path} page={project} afterglow={afterglow} />
      <Footer afterglow={afterglow} />
    </>
  ) : (
    <>
      {/* Site navigation */}
      <Navbar key="home" onOpenResume={openResume} onToggleTerminal={toggleTerminal} />

      {/* Page sections */}
      <Hero onOpenResume={openResume} onToggleTerminal={toggleTerminal} />
      <About afterglow={afterglow} />
      {!afterglow && <><Experience /><Skills /></>}
      <Suspense fallback={<section id="homelab" aria-label="Loading homelab map" style={{ minHeight: 1100 }} />}>
        <HomelabMap afterglow={afterglow} />
      </Suspense>
      <Projects afterglow={afterglow} />
      {afterglow && <><Experience afterglow /><Skills afterglow /></>}
      <Certifications />
      <Contact afterglow={afterglow} />
      <Footer afterglow={afterglow} />
    </>
  ), [afterglow, project, Hero, Navbar, openResume, toggleTerminal])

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
