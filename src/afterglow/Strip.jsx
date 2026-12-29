import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Pause, Play, X } from 'lucide-react'
import { toggleMotion, useMotion } from '../hooks/useMotion'
import { BARS } from './bars'
import { go } from './go'

/** The top of the bars stays on screen as the navigation. */
export default function Strip({ onOpenResume, onToggleTerminal }) {
  const motion = useMotion()
  const [active, setActive] = useState('')
  const [away, setAway] = useState(false)
  const [open, setOpen] = useState(false)
  const trigger = useRef(null)
  const links = useRef(null)

  useEffect(() => {
    function update() {
      const line = window.innerHeight * .42
      const current = BARS.findLast(({ id }) => {
        const section = document.getElementById(id)
        return section && section.getBoundingClientRect().top < line
      })
      setActive(current?.id || '')
      setAway(document.body.scrollTop > window.innerHeight * .55)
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

  function follow(event, id) {
    event.preventDefault()
    setOpen(false)
    if (id === 'resume') onOpenResume()
    else go(id)
  }

  return (
    <>
      <header className={`strip ${open ? 'is-open' : ''} ${away ? 'is-away' : ''}`} onBlur={event => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}>
        <nav aria-label="Main navigation" ref={links}>
          {BARS.map(({ id, label, color, ink }) => (
            <a key={id} href={'#' + id} style={{ '--bar': color, '--on-bar': ink }}
              aria-current={active === id ? 'location' : undefined}
              onClick={event => follow(event, id)}><span>{label}</span></a>
          ))}
        </nav>
        <button className="strip-menu" ref={trigger} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}>{open ? <X size={22} /> : 'Menu'}</button>
      </header>
      <div className={away ? 'deck-keys is-shown' : 'deck-keys'}>
        <button className="ask-key" aria-label="Toggle AI chat" onClick={onToggleTerminal}>
          <MessageCircle size={19} /> <span>Ask my AI</span>
        </button>
        <MotionKey motion={motion} />
      </div>
    </>
  )
}

export function MotionKey({ motion }) {
  const label = motion ? 'Pause site animations' : 'Play site animations'
  return (
    <button className="motion-key" aria-label={label} title={label} onClick={toggleMotion}>
      {motion ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
    </button>
  )
}
