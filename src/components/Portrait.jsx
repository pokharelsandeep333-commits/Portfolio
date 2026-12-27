import { useEffect, useRef } from 'react'

export default function Portrait({ useVideo, setVideoFailed, still = false, scrollcraft = false, onBlocked }) {
  const videoRef = useRef(null)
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
      if (!video.paused) return
      const result = video.play()
      result?.catch?.((error) => {
        if (!active || error.name === 'AbortError') return
        if (error.name === 'NotAllowedError' && onBlocked) onBlocked(true)
        else setVideoFailed(true)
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

    observer.observe(video)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      active = false
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      video.pause()
    }
  }, [useVideo, still, setVideoFailed, onBlocked])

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
          autoPlay={!still}
          muted
          loop
          playsInline
          preload="metadata"
          poster={scrollcraft ? '/scrollcraft-poster.webp' : '/hero-static-lightning-poster.webp'}
          onError={() => setVideoFailed(true)}
        >
          <source src={scrollcraft ? '/scrollcraft-portrait.mp4' : '/hero-static-lightning.mp4'} type="video/mp4" />
        </video>
      )}
    </>
  )
}
