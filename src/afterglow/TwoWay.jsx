import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { about } from '../data/skills'
import { sendsDirectly, useContactForm } from '../hooks/useContactForm'
import { BARS } from './bars'
import Seam from './Seam'
import { easeOut, mix, useScrub } from './useScrub'

/** A two-way interview. The second screen fills in as the visitor types. */
export default function TwoWay() {
  const { form, status, setStatus, handleSubmit, field } = useContactForm()
  const screens = useRef(null)
  const name = form.name.trim()
  const initials = name.split(/\s+/).slice(0, 2).map(word => [...word][0] || '').join('').toUpperCase()

  useScrub(screens, (progress, element) => {
    const [mine, yours] = element.children
    const away = 1 - easeOut(progress)
    mine.style.transform = away ? `translateX(${-22 * away}%) rotateY(${mix(0, 38, away)}deg)` : ''
    yours.style.transform = away ? `translateX(${22 * away}%) rotateY(${mix(0, -38, away)}deg)` : ''
  }, { start: 'top 100%', end: 'top 42%' })

  return (
    <section id="contact" aria-labelledby="contact-title">
      <Seam shape="climb" />
      <div className="two-way">
        <div className="screens" ref={screens}>
          <figure className="screen">
            <img src="/hero-portrait-sm.webp" alt="" width="750" height="901" loading="lazy" />
            <figcaption><strong>{about.name}</strong>{about.contact.location}</figcaption>
          </figure>
          <figure className={name ? 'screen screen-guest has-guest' : 'screen screen-guest'} aria-hidden="true">
            <div className="no-signal">{BARS.map(bar => <i key={bar.id} style={{ background: bar.color }} />)}</div>
            <b>{initials}</b>
            <figcaption><strong>{name || 'Your name'}</strong>{form.email.trim() || 'Your email'}</figcaption>
          </figure>
        </div>
        <div className="contact-copy">
          <h2 id="contact-title">Let’s connect</h2>
          <p>
            I'm looking for internships in SOC analysis, DevSecOps, cloud and DevOps, or
            network engineering. If you're working on something interesting, I'd like to
            hear about it.
          </p>
          <ul>
            <li><a href={about.contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={20} /></a></li>
            <li><a href={about.contact.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={20} /></a></li>
            <li><a href={'mailto:' + about.contact.email}>{about.contact.email}</a></li>
          </ul>
        </div>
        {status === 'sent' ? (
          <div className="contact-form contact-sent" role="status">
            <h3>Message sent!</h3>
            <p>I'll get back to you soon.</p>
            <button onClick={() => setStatus('idle')}>Send another message</button>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit}>
            <label htmlFor="contact-name">Your name</label>
            <input id="contact-name" type="text" autoComplete="name" required {...field('name')} />
            <label htmlFor="contact-email">Email address</label>
            <input id="contact-email" type="email" autoComplete="email" required {...field('email')} />
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" rows={5} required {...field('message')} />
            {status === 'error' && (
              <p role="alert">Something went wrong. Please email me at <a href={'mailto:' + about.contact.email}>{about.contact.email}</a></p>
            )}
            <button id="contact-submit" type="submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : sendsDirectly ? 'Send message' : 'Open email app'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
