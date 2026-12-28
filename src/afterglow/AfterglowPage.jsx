import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import '@fontsource-variable/mona-sans/wdth.css'
import './afterglow.css'
import Stage from './Stage'
import Topbar from './Topbar'
import Hero from './Hero'
import About from './About'
import Homelab from './Homelab'
import Projects from './Projects'
import Experience from './Experience'
import Skills from './Skills'
import Contact from './Contact'
import Footer from './Footer'
import Companion from './Companion'

const widths = { 'is-narrow': 1080, 'is-compact': 880, 'is-phone': 767 }

/**
 * Afterglow: one set of blocks that starts as Sandeep's portrait and rebuilds
 * itself into every chapter. Layers, back to front: colored grounds and the
 * first name, the 3D canvas, then all text and controls.
 */
export default function AfterglowPage({ onOpenResume, onToggleTerminal }) {
  const page = useRef(null)
  const [scene, setScene] = useState(null)
  const [stage, setStage] = useState('loading')

  const ready = useCallback((next, works) => {
    setScene(next)
    setStage(works ? 'live' : 'photo')
  }, [])

  // The chat drawer narrows the page without changing the window, so the layout
  // follows the page's width. (A CSS container would trap the fixed canvas in
  // browsers where containers still apply layout containment.)
  useLayoutEffect(() => {
    const element = page.current
    const fit = () => Object.entries(widths).forEach(([name, max]) => element.classList.toggle(name, element.clientWidth <= max))
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    window.addEventListener('portfolio:resize', fit)
    return () => { observer.disconnect(); window.removeEventListener('portfolio:resize', fit) }
  }, [])

  // index.html loads analytics after this event
  useEffect(() => {
    if (stage !== 'loading') window.dispatchEvent(new Event('portfolio:hero-ready'))
  }, [stage])

  return (
    <div className="afterglow" ref={page} data-stage={stage}>
      <Topbar onOpenResume={onOpenResume} />
      <Stage page={page} onReady={ready} />
      <main>
        <Hero scene={scene} onToggleTerminal={onToggleTerminal} />
        <About scene={scene} />
        <Homelab scene={scene} />
        <Projects scene={scene} />
        <Experience scene={scene} />
        <Skills scene={scene} />
        <Contact scene={scene} />
      </main>
      <Footer />
      <Companion scene={scene} onToggleTerminal={onToggleTerminal} />
    </div>
  )
}
