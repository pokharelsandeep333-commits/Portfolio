import { useRef } from 'react'
import { education, experience } from '../data/skills'
import Seam from './Seam'
import { easeOut, span, useScrub } from './useScrub'

const months = { January: 0, February: 1, March: 2, April: 3, May: 4, June: 5, July: 6, August: 7, September: 8, October: 9, November: 10, December: 11, Fall: 7.6, Spring: 0, Summer: 4.5 }
function startOf(period) {
  const [name, year] = period.split(' ')
  return Number(year) * 12 + (months[name] ?? 0)
}

const programs = [
  ...education.map(item => ({ ...item, title: item.degree, place: item.school })),
  ...experience.map(item => ({ ...item, title: item.role, place: item.org, link: item.orgLink })),
].map(item => ({ ...item, start: startOf(item.period) })).sort((a, b) => a.start - b.start)

/** A program guide: each block starts when the job did and runs up to today. */
export default function Guide() {
  const today = new Date()
  const now = today.getFullYear() * 12 + today.getMonth() + today.getDate() / 31
  const first = programs[0].start
  // Leave at least 30% of the row so the newest title always fits its block.
  const offset = start => Math.min(.7, (start - first) / (now - first))

  return (
    <section id="experience" aria-labelledby="experience-title">
      <Seam shape="fall" />
      <div className="guide">
        <h2 id="experience-title">School, help desk and game day, all at once</h2>
        <div className="programs">
          {programs.map(program => <Program key={program.title} program={program} offset={offset(program.start)} />)}
        </div>
      </div>
    </section>
  )
}

function Program({ program, offset }) {
  const root = useRef(null)
  useScrub(root, (progress, element) => {
    const block = element.querySelector('.program-block')
    block.style.clipPath = `inset(0 ${(1 - easeOut(span(progress, 0, .8))) * 100}% 0 0)`
  }, { start: 'top 92%', end: 'top 38%' })

  return (
    <article ref={root} style={{ '--offset': offset }}>
      <div className="program-row">
        <p className="program-since">{program.period.replace(' to Present', '')}</p>
        <div className="program-block"><h3>{program.title}</h3><span>{offset ? 'Now' : `${program.period.replace(' to Present', '')} to now`}</span></div>
      </div>
      <div className="program-notes">
        <p>
          {program.link ? <a href={program.link} target="_blank" rel="noopener noreferrer">{program.place}</a> : program.place}
          <br />{program.location}{program.type && `, ${program.type.toLowerCase()}`}
        </p>
        <ul data-count={program.bullets.length}>{program.bullets.map(item => <li key={item}>{item}</li>)}</ul>
      </div>
    </article>
  )
}
