import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { skills } from '../data/skills'

export default function Skills() {
  const [coreOnly, setCoreOnly] = useState(false)
  useLayoutEffect(() => { ScrollTrigger.refresh() }, [coreOnly])
  const sectionRef = useRef(null)
  const headingRef = useRef(null)
  const gridRef    = useRef(null)

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      // Heading fade-up
      gsap.fromTo(
        headingRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: headingRef.current, start: 'top 85%', once: true },
        }
      )

      // Cards stagger fade-up
      gsap.fromTo(
        gridRef.current.children,
        { y: 30, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: gridRef.current, start: 'top 80%', once: true },
        }
      )
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative py-20 sm:py-24 lg:py-28 px-5 sm:px-6"
    >
      <div className="section-divider mb-10 sm:mb-16" />

      <div className="max-w-6xl mx-auto">
        <div ref={headingRef} className="skills-title">
          <h2 className="section-heading">Technical skills<span>.</span></h2>
          <button className="skill-filter" aria-pressed={coreOnly} onClick={() => setCoreOnly(!coreOnly)}>
            <span aria-hidden="true" /> Core skills only
          </button>
        </div>
        <div ref={gridRef}>
          {skills.map(group => (
            <div key={group.category} className="skill-row">
              <h3>{group.category}</h3>
              <ul>
                {(coreOnly ? group.highlight : group.items).map(item => (
                  <li key={item} className={group.highlight.includes(item) ? 'core' : ''}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
