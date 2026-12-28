import { education, experience } from '../data/skills'
import Seat from './Seat'

const figures = ['headset', 'camera']

export default function Experience({ scene }) {
  return (
    <section id="experience" className="experience" aria-labelledby="experience-title">
      <h2 id="experience-title">My work at Dakota State</h2>
      {experience.map((job, i) => (
        <article key={job.role} data-chapter className={`chapter job ${i % 2 ? '' : 'is-flipped'}`}>
          <div className="chapter-grid">
            <div className="chapter-text">
              <h3>{job.role}</h3>
              <p className="lead"><a href={job.orgLink} target="_blank" rel="noopener noreferrer">{job.org}</a></p>
              <p className="job-meta">{job.period} · {job.location} · {job.type}</p>
              <ul className="highlights">{job.bullets.map(text => <li key={text}>{text}</li>)}</ul>
            </div>
            <div className="chapter-stage"><Seat figure={figures[i % figures.length]} scene={scene} scale={.96} /></div>
          </div>
        </article>
      ))}
      {education.map(item => (
        <article key={item.degree} className="school">
          <div><h3>{item.degree}</h3><p>{item.school}</p><p className="job-meta">{item.period} · {item.location}</p></div>
          <ul className="highlights">{item.bullets.map(text => <li key={text}>{text}</li>)}</ul>
        </article>
      ))}
    </section>
  )
}
