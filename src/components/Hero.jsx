import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import MagneticButton from './MagneticButton'
import { MOBILE_QUERY, useMediaQuery } from '../hooks/useMediaQuery'

import { ArrowUpRight, Pause, Play, Sparkles, Globe2, Mail } from 'lucide-react'
import { about } from '../data/skills'
import { NightSky, Orbit } from './NightSky'
import { useMotion, toggleMotion, scrollBehavior } from '../hooks/useMotion'

const localTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
})

function HomeTime() {
  const [time, setTime] = useState(() => localTime.format())
  useEffect(() => {
    const timer = setInterval(() => setTime(localTime.format()), 10000)
    return () => clearInterval(timer)
  }, [])
  return <span className="local"><Globe2 size={16} /> Madison, SD <i /> {time}</span>
}

export default function Hero({ onToggleTerminal }) {
  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const [videoFailed, setVideoFailed] = useState(false)
  const motion = useMotion()
  const isMobile = useMediaQuery(MOBILE_QUERY)
  const useVideo = !isMobile && !videoFailed

  useLayoutEffect(() => {
    const ready = () => window.dispatchEvent(new Event('portfolio:hero-ready'))
    if (!motion) {
      ready()
      return
    }
    let cancelled = false
    let frame
    const ctx = gsap.context(() => {
      const scrollTrigger = {
        trigger: sectionRef.current, start: 'top top', end: 'bottom top', scrub: .45,
      }
      gsap.to('.stars', { yPercent: 23, ease: 'none', scrollTrigger })
      gsap.to('.hero-scene', { yPercent: 18, ease: 'none', scrollTrigger })
      gsap.to('.orbit', { rotation: 24, ease: 'none', scrollTrigger })
      gsap.to('.ridge', { yPercent: -7, ease: 'none', scrollTrigger })
      const boot = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' }, onComplete: ready })
      boot.fromTo('.hero-content > *', { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: .86, stagger: .105 }, 0)
        .fromTo('.hero-media', { opacity: 0, scale: .94 }, { opacity: 1, scale: 1, duration: 1.3 }, 0)
        .fromTo('.orbit', { opacity: 0 }, { opacity: 1, duration: 1.15 }, .26)
        .fromTo('.hero-base', { opacity: 0 }, { opacity: 1, duration: .6 }, .62)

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
  }, [motion])

  useEffect(() => {
    const video = videoRef.current
    const section = sectionRef.current
    if (typeof IntersectionObserver === 'undefined') return

    if (!motion) {
      video?.pause()
      return
    }
    let heroInView = true
    let active = true

    const play = () => {
      if (!video) return
      const result = video.play()
      result?.catch?.((error) => {
        if (active && error.name !== 'AbortError') setVideoFailed(true)
      })
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        heroInView = entry.isIntersecting
        section.classList.toggle('offstage', !heroInView)
        if (heroInView && !document.hidden) play()
        else video?.pause()
      },
      { threshold: 0.05 },
    )

    const onVisibilityChange = () => {
      if (document.hidden || !heroInView) video?.pause()
      else play()
    }

    observer.observe(section)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      active = false
      observer.disconnect()
      section.classList.remove('offstage')
      document.removeEventListener('visibilitychange', onVisibilityChange)
      video?.pause()
    }
  }, [useVideo, motion])

  return (
    <section id="hero" ref={sectionRef} className="hero-section" aria-label="Hero section">
      <NightSky />
      <div className="hero-scene" aria-hidden="true">
        <Orbit />
        <div className="hero-media">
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
              autoPlay={motion}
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
        <Orbit front />
      </div>
      <div className="ridge" aria-hidden="true" />
      <div className="hero-content">
        <p className="availability"><span /> Open to internships</p>
        <h1 className="hero-name">Sandeep <br />Pokharel<span>.</span></h1>
        <p className="hero-tagline">
          I study Cyber Operations and work in IT support at Dakota State University.
          After hours, I build apps and run a home SOC on my own servers.
        </p>
        <div className="hero-ctas">
          <MagneticButton as="button" id="hero-cta-projects" className="btn-primary"
            onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: scrollBehavior() })}>
            View my work <ArrowUpRight size={19} />
          </MagneticButton>
          <MagneticButton as="button" id="hero-cta-chat" className="btn-outline"
            aria-label="Chat with Digital Sandeep" onClick={onToggleTerminal}>
            <Sparkles size={18} /> Ask my AI
          </MagneticButton>
        </div>
      </div>
      <div className="hero-base">
        <div className="socials">
          <a href={about.contact.github} aria-label="GitHub" target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" width="20" fill="currentColor" aria-hidden="true">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
            </svg>
          </a>
          <a href={about.contact.linkedin} aria-label="LinkedIn" target="_blank" rel="noreferrer">
            <svg viewBox="0 0 24 24" width="19" fill="currentColor" aria-hidden="true">
              <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2zM4 6a2 2 0 100-4 2 2 0 000 4z"/>
            </svg>
          </a>
          <a href={`mailto:${about.contact.email}`} aria-label="Email"><Mail size={20} /></a>
        </div>
        <HomeTime />
        <button className="motion-control" onClick={toggleMotion} title={motion ? 'Pause site animations' : 'Play site animations'}
          aria-label={motion ? 'Pause site animations' : 'Play site animations'}>
          {motion ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
        </button>
      </div>
    </section>
  )
}
