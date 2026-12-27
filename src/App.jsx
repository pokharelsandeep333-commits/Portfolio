import { isScrollcraft } from './view'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import About from './components/About'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Certifications from './components/Certifications'
import Contact from './components/Contact'
import Footer from './components/Footer'
import ResumeView from './components/ResumeView'
import Terminal from './components/Terminal'

const HomelabMap = lazy(() => import('./components/HomelabMap'))

export default function App({ layout }) {
  const { Hero, Navbar, Skills } = layout
  const [isResumeOpen, setIsResumeOpen] = useState(false)
  const [isTerminalOpen, setIsTerminalOpen] = useState(false)

  useEffect(() => {
    if (isTerminalOpen) {
      document.body.classList.add('chat-open')
    } else {
      document.body.classList.remove('chat-open')
    }
  }, [isTerminalOpen])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === '\\') {
        e.preventDefault()
        setIsTerminalOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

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

  // Toggle, not open. The content wrapper below closes the drawer on any
  // click that bubbles to it, so a button that only ever set `true` would be
  // undone in the same batch. Stopping propagation here keeps the toggle.
  const toggleTerminal = useCallback((e) => {
    e?.stopPropagation?.()
    setIsTerminalOpen((open) => !open)
  }, [])

  // Opening the chat animates the page-shell padding for 700ms. Re-rendering
  // all eight sections on that first frame measured ~66ms of script — a
  // visible stutter right where the slide should be smoothest. Nothing in
  // here reads the chat state, so freeze the element tree and let only the
  // drawer re-render.
  const page = useMemo(() => (
    <>
      {/* Site navigation */}
      <Navbar onOpenResume={openResume} onToggleTerminal={toggleTerminal} />

      {/* Page sections */}
      <Hero onOpenResume={openResume} onToggleTerminal={toggleTerminal} />
      <About />
      {!isScrollcraft && <><Experience /><Skills /></>}
      <Suspense fallback={<section id="homelab" aria-label="Loading homelab map" style={{ minHeight: 1100 }} />}>
        <HomelabMap />
      </Suspense>
      <Projects />
      {isScrollcraft && <><Experience /><Skills /></>}
      <Certifications />
      <Contact />
      <Footer />
    </>
  ), [openResume, toggleTerminal, Hero, Navbar, Skills])

  return (
    <div className={`min-h-screen text-white font-body ${isScrollcraft ? 'overflow-x-clip' : 'overflow-x-hidden'}`}>

      {/* Main Content Wrapper — a click anywhere that is not a chat control
          dismisses the drawer.

          The drawer makes room by padding THIS wrapper, never by setting a
          margin on `body`. `body` is the page's scroll container and the
          scroller every ScrollTrigger is bound to, so animating its width made
          the whole scroll system recalculate on every frame. Padding a child
          keeps the scroll container a fixed size.

          The padding itself, its width, and its timing live in the
          `.page-shell` rules in index.css, keyed off `body.chat-open`, so the
          page and the drawer share one duration and curve. */}
      <div className="page-shell w-full" onClick={closeTerminal}>
        {page}
      </div>

      {/* Terminal Sidebar Modal */}
      <Terminal isOpen={isTerminalOpen} onClose={closeTerminal} />

      {/* Dynamic resume modal — rendered on demand */}
      {isResumeOpen && <ResumeView onClose={closeResume} />}
    </div>
  )
}
