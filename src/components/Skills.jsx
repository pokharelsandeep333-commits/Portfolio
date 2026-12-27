import { useMotion } from '../hooks/useMotion'
import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ShieldCheck, Code2, Cloud, PanelsTopLeft, BrainCircuit, MonitorCog, Wrench } from 'lucide-react'
import { skills } from '../data/skills'

const icons = [ShieldCheck, Code2, Cloud, PanelsTopLeft, BrainCircuit, MonitorCog, Wrench]

export default function Skills() {
  const sectionRef = useRef(null)
  const headingRef = useRef(null)
  const gridRef    = useRef(null)

  const motion = useMotion()
  useLayoutEffect(() => {
    if (!motion) return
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
  }, [motion])

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative py-20 sm:py-24 lg:py-28 px-5 sm:px-6"
    >
      <div className="section-divider mb-10 sm:mb-16" />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div ref={headingRef} className="mb-10 sm:mb-14">
          <p className="section-label">Technical Skills</p>
          <h2 className="section-heading">
            What I <span>work with</span>
          </h2>
        </div>

        <p className="skill-key"><i /> Core proficiency</p>
        <div ref={gridRef}>
          {skills.map((group, i) => {
            const Icon = icons[i]
            return (
              <div key={group.category} className="proficiencies">
                <h3><Icon aria-hidden="true" strokeWidth={1.6} /> {group.category}</h3>
                <ul>
                  {group.items.map(item => (
                    <li key={item} className={group.highlight.includes(item) ? 'core' : ''}>
                      {group.highlight.includes(item) && <><i /><span className="sr-only">Core proficiency </span></>}
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
