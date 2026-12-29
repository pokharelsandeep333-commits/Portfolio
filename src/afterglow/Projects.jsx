import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projects } from '../data/projects'
import { scrollBehavior, useMotion } from '../hooks/useMotion'
import Feed from './feeds'
import Headline from './Headline'
import { ease, mix, span, useResize, useScrub } from './useScrub'
import Seam from './Seam'

// A highlight that names the demo's own address shows it as a link.
function Highlight({ text, demo }) {
  const host = demo && new URL(demo).host
  const at = host ? text.indexOf(host) : -1
  if (at === -1) return text
  return <>{text.slice(0, at)}<a href={demo} target="_blank" rel="noopener noreferrer">{host}</a>{text.slice(at + host.length)}</>
}

const roomLength = () => '+=' + window.innerHeight * .95

function read(index) {
  const article = document.getElementById('work-' + index)
  article.focus({ preventScroll: true })
  article.scrollIntoView({ behavior: scrollBehavior() })
}

/**
 * The control room. It opens as a wall of eight monitors, which then settle into
 * the source row under one large program monitor. That monitor cuts to whichever
 * project is being read.
 */
export default function Projects() {
  const motion = useMotion()
  const room = useRef(null)
  const wall = useRef(null)
  const reports = useRef(null)
  const [active, setActive] = useState(0)
  const [previous, setPrevious] = useState(0)
  const settled = useRef(0)

  function draw(progress = settled.current) {
    settled.current = progress
    const stage = wall.current
    const W = stage.clientWidth
    const H = stage.clientHeight
    const sources = stage.querySelectorAll('.source')
    const program = stage.querySelector('.program')
    if (W < 900) {
      for (const element of [...sources, program]) element.removeAttribute('style')
      return
    }
    const edge = Math.max(W * .045, (W - 1440) / 2)
    const width = Math.min(W * .54, (H - 190) * 16 / 9)
    const gap = 10
    const small = (width - gap * 7) / 8
    const top = Math.max(24, (H - width * 9 / 16 - small * 9 / 16 - 52) / 2)
    const final = { x: edge, y: top, w: width }

    // The wall: four across, two down, curved toward the viewer at its ends.
    const wallGap = W * .016
    const cell = Math.min((W * .965 - wallGap * 3) / 4, (H - 170) / 2 * 16 / 9)
    const wallLeft = (W - cell * 4 - wallGap * 3) / 2
    const rowHeight = cell * 9 / 16 + 44
    const wallTop = (H - rowHeight * 2 + 14) / 2
    const at = i => ({ x: wallLeft + i % 4 * (cell + wallGap), y: wallTop + Math.floor(i / 4) * rowHeight })

    sources.forEach((source, i) => {
      const t = ease(span(progress, .12 + (i % 4) * .045, .8 + (i % 4) * .045))
      const from = at(i)
      const x = mix(from.x, edge + i * (small + gap), t)
      const y = mix(from.y, top + width * 9 / 16 + 30, t)
      const bend = (1 - t) * [16, 5, -5, -16][i % 4]
      source.style.width = cell + 'px'
      source.style.transform = `translate(${x}px, ${y}px) scale(${mix(1, small / cell, t)}) perspective(1200px) rotateY(${bend}deg)`
      source.style.setProperty('--name', 1 - span(progress, .1, .3))
    })
    const t = ease(span(progress, .2, .92))
    const first = at(0)
    program.style.width = final.w + 'px'
    program.style.transform = `translate(${mix(first.x, final.x, t)}px, ${mix(first.y, final.y, t)}px) scale(${mix(cell / final.w, 1, t)})`
    program.style.visibility = progress > .2 ? 'visible' : 'hidden'
  }
  useScrub(room, draw, { start: 'top top', end: roomLength })
  useResize(wall, () => draw())

  useLayoutEffect(() => { draw(motion ? settled.current : 1) }, [motion])

  useEffect(() => {
    function update() {
      const line = window.innerHeight * .55
      const index = [...reports.current.children].findLastIndex(item => item.getBoundingClientRect().top < line)
      setActive(Math.max(0, index))
    }
    update()
    document.body.addEventListener('scroll', update, { passive: true })
    return () => document.body.removeEventListener('scroll', update)
  }, [])

  // The last picture stays underneath while the new one wipes across it.
  useEffect(() => {
    const timer = setTimeout(() => setPrevious(active), 700)
    return () => clearTimeout(timer)
  }, [active])

  return (
    <section id="projects" aria-labelledby="projects-title">
      <Seam shape="climb" />
      <div className="slate"><Headline id="projects-title">Things I’ve built</Headline></div>
      <div className="room" ref={room}>
        <div className="wall" ref={wall}>
          {projects.map((project, i) => (
            <button key={project.title} className="source" onClick={() => read(i)}
              data-tally={i === active ? 'program' : i === active + 1 ? 'preview' : undefined}
              aria-label={`Go to ${project.title}`}>
              <Feed project={project} index={i} />
              <span aria-hidden="true">{project.title}</span>
            </button>
          ))}
          <div className="program" aria-hidden="true">
            <Feed project={projects[previous]} index={previous} />
            <div className="on-air" key={active}><Feed project={projects[active]} index={active} live={motion} /></div>
          </div>
        </div>
        <div className="reports" ref={reports}>
          {projects.map((project, i) => (
            <article key={project.title} id={'work-' + i} tabIndex={-1} aria-label={`Project: ${project.title}`}>
              <div className="inline-monitor" aria-hidden="true"><Feed project={project} index={i} /></div>
              <h3>{project.title}</h3>
              <p className="report-lead">{project.description}</p>
              <ul>{project.highlights.map(item => <li key={item}><Highlight text={item} demo={project.demo} /></li>)}</ul>
              <p className="report-stack"><strong>Built with</strong> {project.stack.join(', ')}</p>
              <div className="report-links">
                {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} live demo`}>Open it <ArrowUpRight size={18} /></a>}
                {project.github && <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} on GitHub`}>See the code <ArrowUpRight size={18} /></a>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
