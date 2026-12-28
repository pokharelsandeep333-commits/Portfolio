import { about } from '../data/skills'
import Seat from './Seat'

export default function About({ scene }) {
  return (
    <section id="about" className="chapter about" data-chapter aria-labelledby="about-title">
      <div className="chapter-grid">
        <div className="chapter-text">
          <h2 id="about-title">From Kathmandu<br /> to Madison</h2>
          {about.bio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <dl className="facts">
            {about.details.map(({ label, val, sub }) => (
              <div key={label}><dt>{label}</dt><dd>{val}<small>{sub}</small></dd></div>
            ))}
          </dl>
        </div>
        <div className="chapter-stage"><Seat figure="globe" scene={scene} scale={1.02} /></div>
      </div>
    </section>
  )
}
