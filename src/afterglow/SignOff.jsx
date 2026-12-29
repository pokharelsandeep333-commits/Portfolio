import { useRef } from 'react'
import { ArrowDownToLine, ArrowUp, FileText } from 'lucide-react'
import { projects } from '../data/projects'
import { about, education, experience } from '../data/skills'
import { designHref } from '../design'
import { go } from './go'
import { useMotion } from '../hooks/useMotion'
import NameBars from './NameBars'
import { MotionKey } from './Strip'
import Seam from './Seam'
import { easeOut, mix, useScrub } from './useScrub'

/** The last bar holds the résumé, and the card comes back to end the page. */
export default function SignOff({ onOpenResume }) {
  const motion = useMotion()
  const sheet = useRef(null)
  const bars = useRef(null)
  useScrub(sheet, (progress, element) => {
    const page = element.firstElementChild
    const away = 1 - easeOut(progress)
    page.style.transform = `translateY(${away * 46}%) rotateX(${mix(8, 58, away)}deg) rotateZ(${mix(-5, -16, away)}deg)`
  }, { start: 'top 100%', end: 'top 22%' })

  return (
    <>
      <section id="resume" aria-labelledby="resume-title">
        <Seam shape="valley" />
        <div className="one-page">
          <div>
            <h2 id="resume-title">The <span className="no-break">one-page</span> version</h2>
            <p>Work, school and projects on a single sheet, ready to print.</p>
            <div className="one-page-actions">
              <button onClick={onOpenResume}><FileText size={19} /> View résumé</button>
              <a href="/Sandeep-Pokharel-Resume.pdf" download="Sandeep-Pokharel-Resume.pdf"><ArrowDownToLine size={19} /> Download PDF</a>
            </div>
          </div>
          <button className="sheet" ref={sheet} onClick={onOpenResume} tabIndex={-1} aria-hidden="true">
            <span className="sheet-page">
              <strong>{about.name}</strong>
              <em>{about.title}</em>
              <b>Education</b>
              {education.map(item => <span key={item.degree}>{item.degree}, {item.school}</span>)}
              <b>Experience</b>
              {experience.map(item => <span key={item.role}>{item.role}<i /><i /><i /></span>)}
              <b>Projects</b>
              {projects.filter(project => !project.hideOnResume).map(project => <span key={project.title}>{project.title}<i /><i /></span>)}
            </span>
          </button>
        </div>
      </section>
      <footer className="sign-off">
        <div className="closing-bars"><NameBars handle={bars} tall={.72} onOpenResume={onOpenResume} /></div>
        <div className="sign-off-row">
          <p>© {new Date().getFullYear()} Sandeep Pokharel. Built with React, Vite and GSAP.</p>
          <nav className="theme-switch" aria-label="Portfolio design">
            <a href={designHref(false)}>Classic</a>
            <a href={designHref(true)} aria-current="page">Afterglow</a>
          </nav>
          <div className="sign-off-end">
            <MotionKey motion={motion} />
            <button onClick={() => go('hero')}>Back to top <ArrowUp size={18} /></button>
          </div>
        </div>
      </footer>
    </>
  )
}
