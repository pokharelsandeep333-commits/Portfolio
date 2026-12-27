import { useMotion } from '../hooks/useMotion'
import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ShieldCheck, Code2, Cloud, PanelsTopLeft, BrainCircuit, MonitorCog, Wrench } from 'lucide-react'
import { skills } from '../data/skills'

const icons = [ShieldCheck, Code2, Cloud, PanelsTopLeft, BrainCircuit, MonitorCog, Wrench]

export default function Skills({ afterglow }) {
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

        {afterglow && <p className="skill-key"><i /> Core proficiency</p>}
        <div ref={gridRef} className={afterglow ? undefined : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'}>
          {skills.map((group, i) => {
            if (!afterglow) return <ClassicSkillGroup key={group.category} group={group} />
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

function ClassicSkillGroup({ group }) {
  return (
    <div
      className={`glass-card p-6 sm:p-8 ${group.wide ? 'sm:col-span-2 lg:col-span-3' : ''}`}
    >
      {/* Icon + category header */}
      <div className="flex items-center gap-3 mb-5">
        <span className="text-2xl" aria-hidden="true">{group.icon}</span>
        <div>
          <p className="font-outfit font-bold text-white text-base leading-tight">
            {group.category}
          </p>
          <p className="text-white/30 text-xs font-inter mt-0.5">
            {group.items.length} skills
          </p>
        </div>
      </div>

      {/* Gold rule */}
      <div className="h-px bg-gradient-to-r from-dsuGold/40 to-transparent mb-5" />

      {/* Skill chips */}
      <div className="flex flex-wrap gap-2">
        {group.items.map((item) => (
          <span
            key={item}
            className={`skill-chip ${group.highlight.includes(item) ? 'highlighted' : ''}`}
          >
            {group.highlight.includes(item) && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-dsuGold mr-1.5 flex-shrink-0"
                aria-hidden="true"
              />
            )}
            {item}
          </span>
        ))}
      </div>

      {/* Core proficiency note */}
      {group.highlight.length > 0 && (
        <p className="text-white/25 text-xs font-inter mt-5 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-dsuGold inline-block" aria-hidden="true" />
          Core proficiency highlighted
        </p>
      )}
    </div>
  )
}
