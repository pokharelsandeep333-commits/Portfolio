import { useState } from 'react'
import { ArrowDown, Mail, MessageCircle } from 'lucide-react'
import { about } from '../data/skills'
import { scrollBehavior } from '../hooks/useMotion'
import { GitHubIcon, LinkedInIcon } from './icons'
import Seat from './Seat'

const replies = [
  'Hi! Go ahead, poke me.',
  'Hey, that tickles.',
  'Every block finds its way back.',
  'Now scroll. I turn into other things.',
]

export default function Hero({ scene, onToggleTerminal }) {
  const [pokes, setPokes] = useState(0)
  return (
    <section id="hero" className="hero" data-chapter aria-label="Introduction">
      <h1 className="hero-title">
        <span className="hero-first">Sandeep</span> <span className="hero-last">Pokharel</span>
      </h1>
      <Seat figure="face" scene={scene} className="hero-seat" onPoke={() => setPokes(count => count % 3 + 1)} />
      {scene && <p className="hero-bubble" key={pokes} role="status">{replies[pokes]}</p>}
      <div className="hero-copy">
        <p>
          I study Cyber Operations and work in IT support at Dakota State University.
          After hours, I build apps and run a home SOC on my own servers.
        </p>
        <div className="actions">
          <button id="hero-cta-projects" className="button button-ink"
            onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: scrollBehavior() })}>
            View my work <ArrowDown size={18} />
          </button>
          <button id="hero-cta-chat" className="button button-line" aria-label="Chat with Digital Sandeep" onClick={onToggleTerminal}>
            <MessageCircle size={18} /> Ask my AI
          </button>
        </div>
      </div>
      <div className="hero-side">
        <p><i aria-hidden="true" /> Open to internships</p>
        <div>
          <a href={about.contact.github} aria-label="GitHub" target="_blank" rel="noreferrer"><GitHubIcon size={20} /></a>
          <a href={about.contact.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer"><LinkedInIcon size={20} /></a>
          <a href={`mailto:${about.contact.email}`} aria-label="Email"><Mail size={21} /></a>
        </div>
      </div>
    </section>
  )
}
