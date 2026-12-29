import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, MessageCircle, X } from 'lucide-react'
import { certifications } from '../data/skills'
import { scrollBehavior } from '../hooks/useMotion'
import { pageLinks } from '../data/pages'
import { siteHref } from '../design'

const sections = ['About', 'Homelab', 'Projects', 'Experience', 'Skills', ...(certifications.length ? ['Certifications'] : []), 'Contact']

export default function Navbar({ project, onOpenResume, onToggleTerminal }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const trigger = useRef(null)
  const links = useRef(null)

  useEffect(() => {
    function update() {
      const current = sections.findLast(name => document.getElementById(name.toLowerCase())?.getBoundingClientRect().top < 155)
      setActive(current || '')
      setScrolled(document.body.scrollTop > 40)
    }
    update()
    document.body.addEventListener('scroll', update, { passive: true })
    return () => document.body.removeEventListener('scroll', update)
  }, [])

  function go(id) {
    setOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() })
  }
  useEffect(() => {
    if (!open) return
    links.current.querySelector('a').focus({ preventScroll: true })
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current.focus()
      }
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [open])

  return (
    <header className={`topbar ${project || scrolled || open ? 'solid' : ''}`} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
    }}>
      <div className="top-inner">
        <a className="monogram" aria-label="Sandeep Pokharel, home" href={project ? siteHref('/') : '#hero'}
          onClick={project ? undefined : event => { event.preventDefault(); go('hero') }}><img src="/monogram-afterglow.svg" width="54" height="36" alt="" /></a>
        <nav aria-label="Main navigation">
          <div className={open ? 'expanded' : ''} id="section-links" ref={links}>
            {project ? pageLinks.map(({ label, href }) => (
              <a key={href} href={siteHref(href)} onClick={() => setOpen(false)} aria-current={href === project.path ? 'page' : undefined}>{label}</a>
            )) : sections.map(name => (
              <a key={name} href={'#' + name.toLowerCase()} aria-current={active === name ? 'location' : undefined}
                onClick={event => { event.preventDefault(); go(name.toLowerCase()) }}>{name}</a>
            ))}
          </div>
        </nav>
        <div className="top-actions">
          {(project || scrolled) && <button aria-label="Toggle AI chat" onClick={onToggleTerminal}><MessageCircle size={20} /></button>}
          <button id="nav-resume-link" aria-label="View resume" onClick={() => { setOpen(false); onOpenResume() }}>
            Résumé <ArrowUpRight size={17} />
          </button>
          <button className="menu-trigger" ref={trigger} aria-label="Toggle menu" aria-expanded={open}
            aria-controls="section-links" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  )
}
