import { useMotion } from '../hooks/useMotion'
import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { experience, education } from '../data/skills'

export default function Experience({ afterglow }) {
  const sectionRef = useRef(null)
  const headingRef = useRef(null)
  const timelineRef = useRef(null)
  const lineRef = useRef(null)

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
      gsap.fromTo(
        timelineRef.current.querySelectorAll('[data-timeline-entry]'),
        { y: 35, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 0.85,
          stagger: 0.18,
          ease: 'power3.out',
          scrollTrigger: { trigger: timelineRef.current, start: 'top 80%', once: true },
        }
      )

      // The accent line follows the reader: its tip stays at 60% of the viewport,
      // and each dot lights up as the tip reaches it.
      gsap.fromTo(
        lineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1, ease: 'none',
          scrollTrigger: { trigger: timelineRef.current, start: 'top 60%', end: 'bottom 60%', scrub: true },
        }
      )
      timelineRef.current.querySelectorAll('[data-timeline-dot]').forEach((dot) => {
        gsap.fromTo(
          dot,
          { opacity: 0.35, scale: 0.85 },
          {
            opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out',
            scrollTrigger: { trigger: dot, start: 'center 60%', toggleActions: 'play none none reverse' },
          }
        )
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [motion])

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative py-20 sm:py-24 lg:py-28 px-5 sm:px-6"
    >
      <div className="section-divider mb-10 sm:mb-16" />

      <div className={afterglow ? 'career mx-auto' : 'max-w-5xl mx-auto'}>
        {/* Header */}
        <div ref={headingRef} className="mb-10 sm:mb-14">
          <p className="section-label">Background</p>
          <h2 className="section-heading">
            Experience &amp; <span>Education</span>
          </h2>
        </div>

        {/* Timeline */}
        <div ref={timelineRef} className="relative space-y-0">
          {/* Vertical line: faint track, with the accent line filling it on scroll */}
          <div
            className="absolute left-[14px] top-2 bottom-2 w-0.5 rounded-full bg-accent/15 pointer-events-none"
            aria-hidden="true"
          >
            <div ref={lineRef} className="h-full w-full origin-top rounded-full bg-accent" />
          </div>

          {/* Work experience entries */}
          {experience.map((job, i) => (
            <TimelineEntry
              afterglow={afterglow}
              key={i}
              dot="work"
              period={job.period}
              title={job.role}
              subtitle={
                <>
                  {job.orgLink ? (
                    <a href={job.orgLink} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors underline decoration-white/20 underline-offset-4">
                      {job.org}
                    </a>
                  ) : (
                    job.org
                  )}
                  {` · ${job.location}`}
                </>
              }
              badge={job.type}
              bullets={job.bullets}
              isLast={i === experience.length - 1 && education.length === 0}
            />
          ))}

          {/* Education entries */}
          {education.map((edu, i) => (
            <TimelineEntry
              afterglow={afterglow}
              key={`edu-${i}`}
              dot="edu"
              period={edu.period}
              title={edu.degree}
              subtitle={`${edu.school} · ${edu.location}`}
              bullets={edu.bullets}
              note={edu.note}
              isLast={i === education.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Reusable timeline entry ──────────────────────────────────────────────────
function TimelineEntry({ afterglow, dot, period, title, subtitle, badge, bullets, note, isLast }) {
  return (
    <div data-timeline-entry className={`relative pl-10 ${isLast ? 'pb-0' : 'pb-10'}`}>
      {/* Dot: the opaque backing keeps the line from showing through */}
      <div className="absolute left-0 top-1 w-[30px] h-[30px] rounded-full bg-canvas" aria-hidden="true" />
      <div
        data-timeline-dot
        className="absolute left-0 top-1 w-[30px] h-[30px] rounded-full border-2 flex items-center justify-center flex-shrink-0"
        style={{
          borderColor: 'var(--accent)',
          background: dot === 'work' ? 'rgb(var(--accent-rgb) / .15)' : 'rgba(255,255,255,0.06)',
        }}
        aria-hidden="true"
      >
        {dot === 'work' ? (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
          </svg>
        )}
      </div>

      {/* Card */}
      <div className={afterglow ? 'milestone' : 'glass-card p-5 sm:p-6'}>
        {/* Top row */}
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-display font-bold text-white text-lg leading-snug">{title}</h3>
            <p className="text-white/65 text-sm font-body mt-0.5">{subtitle}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {badge && (
              <span className="text-xs font-body font-medium px-2.5 py-1 rounded-full bg-accent/10 border border-accent/25 text-accent">
                {badge}
              </span>
            )}
            <span className="text-white/60 text-xs font-body font-medium whitespace-nowrap">
              {period}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-accent/30 to-transparent mb-4" />

        {/* Bullets */}
        {bullets && (
          <ul className="space-y-2">
            {bullets.map((b, i) => (
              <li key={i} className="flex gap-3 text-sm font-body text-white/60 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        )}

        {/* Note (for education) */}
        {note && (
          <p className="text-white/40 text-xs font-body italic mt-1">{note}</p>
        )}
      </div>
    </div>
  )
}
