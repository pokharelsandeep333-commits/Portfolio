import { useEffect, useRef, useState } from 'react'
import { Menu, Pause, Play, X } from 'lucide-react'
import { scrollBehavior, toggleMotion, useMotion } from '../hooks/useMotion'

const sections = ['About', 'Homelab', 'Projects', 'Experience', 'Skills', 'Contact']

export default function Topbar({ onOpenResume }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const motion = useMotion()
  const motionLabel = motion ? 'Pause site animations' : 'Play site animations'
  const trigger = useRef(null)
  const links = useRef(null)

  useEffect(() => {
    function update() {
      const current = sections.findLast(name => document.getElementById(name.toLowerCase())?.getBoundingClientRect().top < 160)
      setActive(current || '')
    }
    update()
    document.body.addEventListener('scroll', update, { passive: true })
    return () => document.body.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    if (!open) return
    links.current.querySelector('a').focus({ preventScroll: true })
    function escape(event) {
      if (event.key !== 'Escape') return
      setOpen(false)
      trigger.current.focus()
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [open])

  function go(event, id) {
    event.preventDefault()
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() })
  }

  return (
    <header className="topbar" onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <div className="topbar-start">
        <a className="mark" href="#hero" aria-label="Sandeep Pokharel, home" onClick={event => go(event, 'hero')}>SP</a>
        <button className="motion-control" onClick={toggleMotion} aria-label={motionLabel} title={motionLabel}>
          {motion ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
        </button>
      </div>
      <div className="topbar-main">
        <nav aria-label="Main navigation" className={open ? 'is-open' : ''} id="section-links" ref={links}>
          {sections.map(name => (
            <a key={name} href={'#' + name.toLowerCase()} aria-current={active === name ? 'location' : undefined}
              onClick={event => go(event, name.toLowerCase())}>{name}</a>
          ))}
        </nav>
        <button id="nav-resume-link" className="topbar-resume" onClick={() => { setOpen(false); onOpenResume() }}>Résumé</button>
        <button className="topbar-menu" ref={trigger} aria-label="Toggle menu" aria-expanded={open}
          aria-controls="section-links" onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
    </header>
  )
}
