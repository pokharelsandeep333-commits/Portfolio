import { useEffect, useRef, useState } from 'react'
import { MOBILE_QUERY, useMediaQuery } from '../hooks/useMediaQuery'

export default function HeroPortrait({ sectionRef, motion = true }) {
  const videoRef = useRef(null)
  const [videoFailed, setVideoFailed] = useState(false)
  const isMobile = useMediaQuery(MOBILE_QUERY)
  const useVideo = !isMobile && !videoFailed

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
  }, [useVideo, motion, sectionRef])

  return (
    <>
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
    </>
  )
}
