import { ArrowDownRight, Sparkles, Pause, Play } from 'lucide-react'
import Socials from './Socials'
import { Signal, Waves } from './Signal'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import MagneticButton from './MagneticButton'
import { MOBILE_QUERY, useMediaQuery } from '../hooks/useMediaQuery'

export default function Hero({ onToggleTerminal }) {
  const sectionRef = useRef(null)
  const mediaRef = useRef(null)
  const videoRef = useRef(null)
  const veilRef = useRef(null)
  const powerlineRef = useRef(null)
  const contentRef = useRef(null)
  const baseRef = useRef(null)

  const isMobile = useMediaQuery(MOBILE_QUERY)
  const [videoFailed, setVideoFailed] = useState(false)
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [paused, setPaused] = useState(false)
  const still = paused || reduced
  const useVideo = !isMobile && !videoFailed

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
        trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: true,
      }
      gsap.to('.dial', { rotation: 85, scale: 1.12, ease: 'none', scrollTrigger })
      gsap.to('.waves', { xPercent: -10, yPercent: -24, ease: 'none', scrollTrigger })
      gsap.to(mediaRef.current, {
        yPercent: 12,
        opacity: 0.25,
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
        .set(copy, { y: 22, opacity: 0 })
        .set(baseRef.current, { opacity: 0 })
        .fromTo(
          powerlineRef.current,
          { scaleX: 0, scaleY: 1, opacity: 1 },
          { scaleX: 1, duration: 0.3, ease: 'power3.inOut' },
          0.1,
        )
        .to(powerlineRef.current, { scaleY: 60, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.3)
        .to(veilRef.current, { autoAlpha: 0, duration: 0.3 }, 0.35)
        .to(copy, { y: 0, opacity: 1, duration: 0.75, stagger: 0.08, ease: 'power3.out' }, 0.45)
        .to(baseRef.current, { opacity: 1, duration: 0.7 }, 0.85)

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

  useEffect(() => {
    const video = videoRef.current
    if (!useVideo || !video || typeof IntersectionObserver === 'undefined') return

    if (still) {
      video.pause()
      return
    }
    let heroInView = true
    let active = true

    const play = () => {
      const result = video.play()
      result?.catch?.((error) => {
        if (active && error.name !== 'AbortError') setVideoFailed(true)
      })
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        heroInView = entry.isIntersecting
        if (heroInView && !document.hidden) play()
        else video.pause()
      },
      { threshold: 0.05 },
    )

    const onVisibilityChange = () => {
      if (document.hidden || !heroInView) video.pause()
      else play()
    }

    observer.observe(sectionRef.current)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      active = false
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      video.pause()
    }
  }, [useVideo, still])

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="hero-section"
      aria-label="Hero section"
    >
      <div className="hero-scene" aria-hidden="true">
        <Signal />

        <div ref={mediaRef} className="hero-media">
          {!useVideo && (
            <div className="hero-portrait hero-portrait--static">
              <img
                className="hero-layer"
                src="/hero-portrait.webp"
                srcSet="/hero-portrait-sm.webp 750w, /hero-portrait.webp 1166w"
                sizes="(max-width: 767px) 74vw, 42vw"
                width="1166"
                height="1400"
                alt="Illustrated portrait of Sandeep Pokharel"
                decoding="async"
                fetchPriority="high"
                draggable="false"
              />
            </div>
          )}

          {useVideo && (
            <video
              ref={videoRef}
              className="hero-video"
              autoPlay={!still}
              muted
              loop
              playsInline
              preload="metadata"
              poster="/hero-static-lightning-poster.webp"
              onError={() => setVideoFailed(true)}
            >
              <source src="/hero-static-lightning.mp4" type="video/mp4" />
            </video>
          )}
        </div>
      </div>

      <div className="signal-field" aria-hidden="true"><Waves /></div>

      <div ref={contentRef} className="hero-content">
        <p className="discipline">IT Support <span>/</span> Cyber Operations</p>
        <h1 className="hero-name">Sandeep{' '}<br />Pokharel<span>.</span></h1>
        <p className="hero-tagline">
          I work in IT support at Dakota State University and study Cyber Operations. After hours, I build and secure my own cloud infrastructure.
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
        {useVideo && !reduced && (
          <button className="motion-control" aria-label={paused ? 'Play portrait' : 'Pause portrait'}
            onClick={() => setPaused(!paused)}>
            {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
          </button>
        )}
      </div>

      <div ref={veilRef} className="hero-veil" aria-hidden="true">
        <div ref={powerlineRef} className="hero-powerline" />
      </div>
    </section>
  )
}
