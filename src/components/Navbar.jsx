import { certifications } from '../data/skills'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Menu, X, MessageCircle } from 'lucide-react'

const sections = ['About', 'Homelab', 'Projects', 'Experience', 'Skills', ...(certifications.length ? ['Credentials'] : []), 'Contact']
const links = sections.map(label => ({
  label, id: label === 'Credentials' ? 'certifications' : label.toLowerCase(),
}))

export default function Navbar({ onOpenResume, onToggleTerminal }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const progress = useRef(null)
  const toggle = useRef(null)
  const navigation = useRef(null)

  useEffect(() => {
    function update() {
      const current = links.findLast(({ id }) => document.getElementById(id)?.getBoundingClientRect().top <= 150)
      const { scrollTop, scrollHeight, clientHeight } = document.body
      progress.current.style.transform = `scaleX(${scrollTop / Math.max(1, scrollHeight - clientHeight)})`
      setActive(current?.id ?? '')
      setScrolled(document.body.scrollTop > 32)
    }
    function escape(event) {
      if (open && event.key === 'Escape') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    if (open) navigation.current.querySelector('a')?.focus()
    update()
    document.body.addEventListener('scroll', update, { passive: true })
    document.addEventListener('keydown', escape)
    return () => {
      document.body.removeEventListener('scroll', update)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <header className={`masthead ${scrolled || open ? 'solid' : ''}`}>
      <div className="reading-progress" ref={progress} aria-hidden="true" />
      <div className="mast-inner">
        <a href="#hero" className="brand" onClick={() => setOpen(false)} aria-label="Sandeep Pokharel, home">
          <img src="/scrollcraft.svg" alt="" width="54" height="31" />
        </a>
        <nav ref={navigation} id="navigation" aria-label="Main" className={open ? 'expanded' : ''}>
          {links.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}
              onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          {scrolled && <button aria-label="Toggle AI chat" onClick={e => { setOpen(false); onToggleTerminal(e) }}><MessageCircle size={19} /></button>}
          <button id="nav-resume-link" aria-label="View resume" onClick={() => { setOpen(false); onOpenResume() }}>
            Resume <ArrowUpRight size={17} />
          </button>
          <button className="menu-toggle" ref={toggle} aria-expanded={open} aria-controls="navigation"
            onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  )
}
