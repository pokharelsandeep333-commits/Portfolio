import { useMotion, scrollBehavior } from '../hooks/useMotion'
import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { projects } from '../data/projects'
import { siteHref } from '../design'

const GitHubIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
  </svg>
)

const ExternalIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>
  </svg>
)

// A highlight that names the demo's own address shows it as a link
function Highlight({ text, demo }) {
  const host = demo && new URL(demo).host
  const at = host ? text.indexOf(host) : -1
  if (at === -1) return text
  return (
    <>
      {text.slice(0, at)}
      <a
        href={demo}
        target="_blank"
        rel="noopener noreferrer"
        className="text-dsuGold no-underline hover:text-white transition-colors"
      >
        {host}
      </a>
      {text.slice(at + host.length)}
    </>
  )
}

export default function Projects({ afterglow }) {
  const sectionRef = useRef(null)
  const headingRef = useRef(null)
  const cardsRef   = useRef(null)

  const motion = useMotion()
  useLayoutEffect(() => {
    if (!motion) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headingRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: headingRef.current, start: 'top 85%', once: true },
        }
      )

      for (const entry of cardsRef.current.children) {
        if (afterglow) {
          const header = entry.querySelector('header')
          const details = entry.querySelector('.writeup')
          // Sticky positioning sets hard bounds. The flexible space below
          // the artwork is the distance the whole group can drift inside them.
          gsap.fromTo(header.querySelector('.project-focus'), { y: 0 }, {
            y: () => parseFloat(getComputedStyle(header).paddingBottom),
            ease: 'none',
            scrollTrigger: {
              trigger: details,
              start: () => 'top ' + getComputedStyle(header).top,
              end: () => '+=' + Math.max(1, details.offsetHeight - header.offsetHeight),
              scrub: .32, invalidateOnRefresh: true,
            },
          })
          gsap.fromTo(entry.querySelector('.project-art'), { rotateX: 14, y: 20 }, {
            rotateX: 0, y: 0, ease: 'none',
            scrollTrigger: { trigger: entry, start: 'top bottom', end: 'top 20%', scrub: .35 },
          })
        }
        gsap.fromTo(entry, { y: afterglow ? 0 : 24, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.65,
          scrollTrigger: { trigger: entry, start: 'top 94%', once: true },
        })
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [motion, afterglow])

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative py-20 sm:py-24 lg:py-28 px-5 sm:px-6"
    >
      <div className="section-divider mb-10 sm:mb-16" />

      <div className="max-w-5xl mx-auto">
        <div ref={headingRef} className="mb-10 sm:mb-14">
          <p className="section-label">Projects</p>
          <h2 className="section-heading">Things I've <span>built</span></h2>
          {afterglow && (
            <nav className="project-index" aria-label="Jump to a project">
              {projects.map((project, i) => (
                <a href={'#work-' + i} key={project.title} onClick={event => {
                  event.preventDefault()
                  const destination = cardsRef.current.children[i]
                  destination.focus({ preventScroll: true })
                  destination.scrollIntoView({ behavior: scrollBehavior() })
                }}>{project.title}</a>
              ))}
            </nav>
          )}
        </div>

        <div ref={cardsRef} className={afterglow ? undefined : 'space-y-6'}>
          {projects.map((p, i) => (
            <article
              key={p.title}
              id={'work-' + i} tabIndex={-1}
              className={afterglow ? 'project-card' : 'glass-card project-card p-6 sm:p-8'}
              aria-label={`Project: ${p.title}`}
            >
              <header>
                <div className={afterglow ? 'project-focus' : 'flex flex-wrap items-start justify-between gap-4 mb-5'}>
                  {afterglow && <div className="project-art" aria-hidden="true" style={{
                    backgroundPosition: (p.art % 2) * 100 + '% ' + Math.floor(p.art / 2) * 100 / 3 + '%',
                  }} />}
                  <div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-1">
                      <h3 className="font-outfit font-bold text-white text-xl">{p.title}</h3>
                      <span className={`badge ${p.badge}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {p.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 flex-shrink-0">
                    {p.page && (
                      <a
                        href={siteHref(p.page)}
                        className="flex items-center gap-1.5 text-dsuGold hover:text-white transition-colors text-sm font-inter font-medium"
                        aria-label={`${p.title}: full write-up`}
                      >
                        Full write-up
                      </a>
                    )}
                    {p.github && p.github !== '#' && (
                      <a
                        href={p.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-white/65 hover:text-dsuGold transition-colors text-sm font-inter"
                        aria-label={`${p.title} on GitHub`}
                      >
                        <GitHubIcon />
                        GitHub
                      </a>
                    )}
                    {p.demo && p.demo !== '#' && (
                      <a
                        href={p.demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-white/65 hover:text-dsuGold transition-colors text-sm font-inter"
                        aria-label={`${p.title} live demo`}
                      >
                        <ExternalIcon />
                        Demo
                      </a>
                    )}
                  </div>
                </div>
              </header>

              <div className="writeup">
                {p.description && (
                  <p className="font-inter text-white/60 leading-relaxed text-base mb-5">{p.description}</p>
                )}

                {p.highlights && (
                  <ul className="space-y-2.5 mb-6">
                    {p.highlights.map((point, i) => (
                      <li key={i} className="flex gap-3 text-base font-inter text-white/70 leading-relaxed [overflow-wrap:anywhere]">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-dsuGold flex-shrink-0" aria-hidden="true" />
                        <span><Highlight text={point} demo={p.demo} /></span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Tech stack */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-white/5">
                  {p.stack.map((s) => (
                    <span key={s} className="tech-chip">{s}</span>
                  ))}
                </div>

              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
