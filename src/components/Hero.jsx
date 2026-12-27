import Portrait from '../components/Portrait'
import { ArrowDownRight, Sparkles, Pause, Play } from 'lucide-react'
import Socials from './Socials'
import { Signal, Waves } from './Signal'
import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import MagneticButton from './MagneticButton'
import { useMediaQuery } from '../hooks/useMediaQuery'

export default function Hero({ onToggleTerminal }) {
  const sectionRef = useRef(null)
  const mediaRef = useRef(null)
  const veilRef = useRef(null)
  const powerlineRef = useRef(null)
  const contentRef = useRef(null)
  const baseRef = useRef(null)

  const [videoFailed, setVideoFailed] = useState(false)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [paused, setPaused] = useState(null)
  const still = paused ?? reduced
  const useVideo = !videoFailed

  useLayoutEffect(() => {
    let cancelled = false
    let frame
    const ctx = gsap.context(() => {
      const copy = contentRef.current.children

      if (reduced) {
        window.dispatchEvent(new Event('portfolio:hero-ready'))
        return
      }
      const scrollTrigger = {
        trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: 0.55,
      }
      gsap.to('.dial', { rotation: 105, scale: 1.18, ease: 'none', scrollTrigger })
      gsap.to('.waves', { xPercent: -10, yPercent: -24, ease: 'none', scrollTrigger })
      gsap.to(mediaRef.current, {
        yPercent: 16,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger,
      })

      const boot = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.out' },
        onComplete: () => {
          gsap.set(veilRef.current, { display: 'none' })
          window.dispatchEvent(new Event('portfolio:hero-ready'))
        },
      })

      boot
        .set(veilRef.current, { autoAlpha: 1, display: 'block' })
        .set(copy, { y: 42, opacity: 0 })
        .fromTo('.hero-scene', { opacity: 0, scale: .88 }, { scale: 1, opacity: 1, duration: 1.4, ease: 'power3.out' }, .62)
        .fromTo('.signal-field', { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 1.15 }, .9)
        .set(baseRef.current, { opacity: 0 }, 0)
        .fromTo(
          powerlineRef.current,
          { scaleX: 0, scaleY: 1, opacity: 1 },
          { scaleX: 1, duration: 0.5, ease: 'power3.inOut' },
          0.1,
        )
        .to(powerlineRef.current, { scaleY: 60, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.52)
        .to(veilRef.current, { autoAlpha: 0, duration: 0.55 }, 0.59)
        .to(copy, { y: 0, opacity: 1, duration: 1, stagger: 0.12, ease: 'power3.out' }, .76)
        .to(baseRef.current, { opacity: 1, duration: 0.7 }, 1.43)

      // Font swaps and the other sections' ScrollTriggers can force a full
      // page layout. Finish that work before the line starts moving.
      Promise.resolve(document.fonts?.ready).then(() => {
        if (cancelled) return
        frame = requestAnimationFrame(() => {
          if (cancelled) return
          ScrollTrigger.refresh()
          frame = requestAnimationFrame(() => {
            if (!cancelled) boot.play(0)
          })
        })
      })
    }, sectionRef)

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      ctx.revert()
    }
  }, [reduced])

  const toggleMotion = () => {
    // A browser blocking autoplay may require play() inside the tap itself.
    if (still) {
      mediaRef.current.querySelector('video')?.play()?.catch(error => {
        if (error.name === 'NotAllowedError') setPaused(true)
      })
    }
    setPaused(!still)
  }

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero-section"
      data-motion={still ? 'paused' : 'running'}
      aria-label="Hero section"
    >
      <div className="hero-scene" aria-hidden="true">
        <Signal />

        <div ref={mediaRef} className="hero-media">
          <Portrait useVideo={useVideo} setVideoFailed={setVideoFailed} still={still} scrollcraft onBlocked={setPaused} />
        </div>
      </div>

      <div className="signal-field" aria-hidden="true"><Waves /></div>

      <div ref={contentRef} className="hero-content">
        <p className="discipline">IT Support <span>/</span> Cyber Operations</p>
        <h1 className="hero-name">Sandeep{' '}<br />Pokharel<span>.</span></h1>
        <p className="hero-tagline">
          I study Cyber Operations and work in IT support at Dakota State University. After hours, I run the homelab that hosts this site.
        </p>
        <div className="hero-ctas">
          <MagneticButton as="button" onClick={() => scrollTo('projects')} className="btn-primary" id="hero-cta-projects">
            View projects <ArrowDownRight size={19} />
          </MagneticButton>
          <MagneticButton as="button" onClick={onToggleTerminal} id="hero-cta-chat" className="btn-outline">
            <Sparkles size={18} /> Ask my AI
          </MagneticButton>
        </div>
      </div>
      <div className="hero-base" ref={baseRef}>
        <Socials />
        {useVideo && (
          <button className="motion-control" aria-label={still ? 'Play portrait' : 'Pause portrait'}
            onClick={toggleMotion}>
            {still ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
          </button>
        )}
      </div>

      <div ref={veilRef} className="hero-veil" aria-hidden="true">
        <div ref={powerlineRef} className="hero-powerline" />
      </div>
    </section>
  )
}
