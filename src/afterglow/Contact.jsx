import { ArrowUpRight, Check, LoaderCircle, Send } from 'lucide-react'
import { about } from '../data/skills'
import { sendsDirectly, useContactForm } from '../hooks/useContactForm'
import Seat from './Seat'

export default function Contact({ scene }) {
  const { status, setStatus, handleSubmit, field } = useContactForm()
  const { email, linkedin, github, location } = about.contact
  return (
    <section id="contact" className="chapter contact" data-chapter aria-labelledby="contact-title">
      <div className="contact-text">
        <h2 id="contact-title">Let’s talk</h2>
        <p className="lead">
          I’m looking for internships in SOC analysis, DevSecOps, cloud and DevOps, or network
          engineering. If you’re working on something interesting, I’d like to hear about it.
        </p>
        {status === 'sent' ? (
          <div className="sent" role="status">
            <Check size={34} />
            <h3>Message sent</h3>
            <p>I’ll get back to you soon.</p>
            <button className="button button-line" onClick={() => setStatus('idle')}>Send another message</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="contact-name">Your name</label>
            <input id="contact-name" type="text" autoComplete="name" required {...field('name')} />
            <label htmlFor="contact-email">Email address</label>
            <input id="contact-email" type="email" autoComplete="email" required {...field('email')} />
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" rows={4} required {...field('message')} />
            {status === 'error' && (
              <p role="alert">The message didn’t send. Please email me at <a href={`mailto:${email}`}>{email}</a>.</p>
            )}
            <button id="contact-submit" type="submit" className="button button-sun" disabled={status === 'sending'}>
              {status === 'sending' ? <>Sending <LoaderCircle size={18} className="turning" /></>
                : <>{sendsDirectly ? 'Send message' : 'Open email app'} <Send size={17} /></>}
            </button>
          </form>
        )}
      </div>
      <div className="contact-stage"><Seat figure="face" scene={scene} className="contact-seat" /></div>
      <ul className="contact-links">
        <li><a href={`mailto:${email}`}>{email} <ArrowUpRight size={17} /></a></li>
        <li><a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={17} /></a></li>
        <li><a href={github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={17} /></a></li>
        <li>{location}</li>
      </ul>
    </section>
  )
}
