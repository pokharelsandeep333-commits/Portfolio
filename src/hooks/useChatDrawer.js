import { motionEnabled } from './useMotion'
import { useLayoutEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useMediaQuery } from './useMediaQuery'

// Measure the current positions (including an interrupted slide), lay out the
// destination once and animate only the visible layers back from their old
// positions. Keep the GSAP scroll transforms on those elements untouched.
const layers = [
  '.hero-video', '.hero-portrait', '.hero-name', '.hero-content > p',
  '.hero-ctas > button', '.hero-scroll-hint', '.navbar-pill',
  '.page-shell > section:not(#hero) > div:last-child', 'footer > div',
  // Afterglow: the canvas eases its own figures across
  '.hero-title span', '.hero-copy', '.hero-side', '.hero-bubble', '.topbar-main', '.chapter-text', '.service', '.homelab-head > *', '.skills-head > *',
].join(', ')

export function useChatDrawer(open) {
  const compact = useMediaQuery('(max-width: 1023px)')
  const animations = useRef([])

  useLayoutEffect(() => {
    const body = document.body
    const changed = body.classList.contains('chat-open') !== open
    const animate = changed && !compact && motionEnabled()
    const entries = animate ? Array.from(document.querySelectorAll(layers), element => ({
      element, from: element.getBoundingClientRect(),
    })).filter(({ from }) => from.bottom > 0 && from.top < innerHeight && from.width) : []

    // Hold the reader's place even when paragraphs above wrap differently.
    const anchor = !compact && changed && body.scrollTop > 0 && body.scrollTop >= body.clientHeight
      ? document.elementFromPoint?.(body.clientWidth / 4, body.clientHeight / 3)?.closest('p, li, article, h2, .glass-card, section')
      : null
    const top = anchor?.getBoundingClientRect().top
    animations.current.forEach(animation => animation.cancel())
    animations.current = []
    body.classList.toggle('chat-open', open)
    // Afterglow settles its width classes now, before the new positions are measured
    window.dispatchEvent(new Event('portfolio:resize'))
    if (!changed || compact) return

    if (anchor) body.scrollTop += anchor.getBoundingClientRect().top - top
    const style = getComputedStyle(body)
    const timing = {
      duration: Number(style.getPropertyValue('--slide-ms')),
      easing: style.getPropertyValue('--slide-ease').trim(),
    }
    const targets = entries.map(({ element, from }) => ({
      element, from, to: element.getBoundingClientRect(),
    }))
    for (const { element, from, to } of targets) {
      if (!to.width || !to.height) continue
      const center = element.matches('section:not(#hero) > div, footer > div, .navbar-pill')
      const dx = from.left - to.left + (center ? (from.width - to.width) / 2 : 0)
      const dy = from.top - to.top
      const scale = element.matches('.hero-video, .hero-portrait, .hero-name')
        ? from.height / to.height : 1
      if (!dx && !dy && scale === 1) continue
      animations.current.push(element.animate([
        { translate: `${dx}px ${dy}px`, scale, transformOrigin: '0 0' },
        { translate: '0 0', scale: 1, transformOrigin: '0 0' },
      ], timing))
    }

    // Recalculate section triggers after the slide, outside its frame budget.
    const timer = setTimeout(() => ScrollTrigger.refresh(), animate ? timing.duration : 0)
    return () => clearTimeout(timer)
  }, [open, compact])

  useLayoutEffect(() => () => {
    document.body.classList.remove('chat-open')
    animations.current.forEach(animation => animation.cancel())
  }, [])

  return compact && open
}
