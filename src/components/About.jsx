import { useMotion } from '../hooks/useMotion'
import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { GraduationCap, Headphones, Radio, MapPin, Languages, Compass } from 'lucide-react'
import { about } from '../data/skills'

const icons = [GraduationCap, Headphones, Radio, MapPin, Languages, Compass]
function fadeUp(targets, trigger, stagger = 0) {
  gsap.fromTo(
    targets,
    { y: 30, opacity: 0 },
    {
      y: 0, opacity: 1,
      duration: 0.85,
      stagger,
      ease: 'power3.out',
      scrollTrigger: { trigger, start: 'top 82%', once: true },
    }
  )
}

export default function About({ afterglow }) {
  const sectionRef = useRef(null)
  const headingRef = useRef(null)
  const bioRef     = useRef(null)
  const cardsRef   = useRef(null)
  const tagsRef    = useRef(null)

  const motion = useMotion()
  useLayoutEffect(() => {
    if (!motion) return
    const ctx = gsap.context(() => {
      fadeUp(headingRef.current, headingRef.current)
      fadeUp(bioRef.current.children, bioRef.current, 0.13)
      fadeUp(cardsRef.current.children, cardsRef.current, 0.09)
      fadeUp(tagsRef.current.children, tagsRef.current, 0.06)
    }, sectionRef)

    return () => ctx.revert()
  }, [motion])

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-20 sm:py-24 lg:py-28 px-5 sm:px-6"
    >
      <div className="section-divider mb-10 sm:mb-16" />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div ref={headingRef} className="mb-10 sm:mb-14">
          <p className="section-label">About Me</p>
          <h2 className="section-heading">
            {afterglow ? <>From Kathmandu <span>to Madison.</span></> : <>A little <span>background</span></>}
          </h2>
        </div>

        <div className={afterglow ? 'bio-columns' : 'grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14'}>
          {/* Left — Bio + Tags */}
          <div>
            <div ref={bioRef} className="space-y-5">
              {about.bio.map((para, i) => (
                <p key={i} className="font-body text-white/65 leading-relaxed text-base">
                  {para}
                </p>
              ))}
            </div>

            <div ref={tagsRef} className="flex flex-wrap gap-2.5 mt-8">
              {about.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs font-body font-medium px-3.5 py-1.5 rounded-full border border-white/10 bg-white/5 text-white/60 hover:border-accent/30 hover:text-white/90 transition-colors cursor-default"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Right — Detail cards */}
          <div ref={cardsRef} className={afterglow ? 'facts' : 'space-y-3'}>
            {about.details.map((d, i) => {
              const Icon = icons[i]
              return (
                <div key={d.label} className={afterglow ? 'fact' : 'glass-card px-5 py-4 flex items-center gap-5'}>
                  {afterglow ? <Icon size={22} strokeWidth={1.6} aria-hidden="true" /> :
                    <div className="w-1 h-10 rounded-full bg-accent flex-shrink-0 opacity-70" />}
                  <div className="min-w-0">
                    <p className="text-white/60 text-xs font-body uppercase tracking-widest mb-0.5">{d.label}</p>
                    {/* Wraps rather than truncating — longer role titles were losing their tail to the ellipsis */}
                    <p className="text-white font-display font-semibold text-sm leading-snug">{d.val}</p>
                    <p className="text-white/65 text-xs font-body mt-0.5">{d.sub}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
