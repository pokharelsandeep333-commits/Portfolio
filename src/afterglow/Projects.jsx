import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/projects'
import { scrollBehavior } from '../hooks/useMotion'
import { GitHubIcon } from './icons'
import Seat from './Seat'

// One figure and one ground per project, in the order of src/data/projects.js
const looks = {
  SandeepCloud: ['cloud', 'sky'],
  'Home SOC Lab (Wazuh SIEM)': ['shield', 'coral'],
  ShiftSentry: ['clock', 'sun'],
  'Private RAG Search Engine': ['search', 'pink'],
  'Private Encrypted DNS Server': ['lock', 'cobalt'],
  'Device Quality Assurance (DQA) Automation Suite': ['inspect', 'lilac'],
  'Agentic LLM-Wiki Template': ['notes', 'sky'],
  'Personal Portfolio': ['monogram', 'sun'],
}
const spare = [['notes', 'ice'], ['monogram', 'lilac']]

// A highlight that names the demo's own address shows it as a link
function Highlight({ text, demo }) {
  const host = demo && new URL(demo).host
  const at = host ? text.indexOf(host) : -1
  if (at === -1) return text
  return <>{text.slice(0, at)}<a href={demo} target="_blank" rel="noopener noreferrer">{host}</a>{text.slice(at + host.length)}</>
}

export default function Projects({ scene }) {
  function jump(event, index) {
    event.preventDefault()
    const destination = document.getElementById('work-' + index)
    destination.focus({ preventScroll: true })
    destination.scrollIntoView({ behavior: scrollBehavior() })
  }
  return (
    <section id="projects" className="projects" aria-labelledby="projects-title">
      <div className="projects-head">
        <h2 id="projects-title">Things I’ve built</h2>
        <nav aria-label="Jump to a project">
          {projects.map((project, i) => (
            <a href={'#work-' + i} key={project.title} onClick={event => jump(event, i)}>{project.title}</a>
          ))}
        </nav>
      </div>
      {projects.map((project, i) => {
        const [figure, ground] = looks[project.title] ?? spare[i % spare.length]
        return (
          <article key={project.title} id={'work-' + i} tabIndex={-1} data-chapter
            className={`chapter project on-${ground} ${i % 2 ? 'is-flipped' : ''}`} aria-label={`Project: ${project.title}`}>
            <div className="chapter-grid">
              <div className="chapter-text">
                <h3>{project.title}</h3>
                <p className="lead">{project.description}</p>
                <div className="actions">
                  {project.demo && <a className="button button-ink" href={project.demo} target="_blank" rel="noopener noreferrer"
                    aria-label={`${project.title} live demo`}>Open it <ArrowUpRight size={18} /></a>}
                  {project.github && <a className="button button-line" href={project.github} target="_blank" rel="noopener noreferrer"
                    aria-label={`${project.title} on GitHub`}><GitHubIcon /> GitHub</a>}
                </div>
                <ul className="highlights">
                  {project.highlights.map(text => <li key={text}><Highlight text={text} demo={project.demo} /></li>)}
                </ul>
                <p className="stack">{project.stack.join(' · ')}</p>
              </div>
              <div className="chapter-stage"><Seat figure={figure} scene={scene} /></div>
            </div>
          </article>
        )
      })}
    </section>
  )
}
