import { useEffect, useRef } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { easeOut, mix, useScrub } from './useScrub'

const widest = width => width < 700 ? 72 : width < 1100 ? 108 : 132

/** One line that stretches from condensed to wide until it fills its container. */
export default function Headline({ id, children }) {
  const root = useRef(null)
  const measured = useRef({ width: 0, progress: 0 })

  function draw(progress, element) {
    const line = element.firstElementChild
    const W = element.clientWidth
    if (!W) return
    if (measured.current.width !== W) {
      line.style.fontStretch = widest(W) + '%'
      line.style.fontSize = '100px'
      line.style.fontSize = 100 * W / (line.offsetWidth || W) * .995 + 'px'
    }
    measured.current = { width: W, progress }
    line.style.fontStretch = mix(50, widest(W), easeOut(progress)).toFixed(1) + '%'
  }
  useScrub(root, draw, { start: 'top 96%', end: 'top 34%', smooth: .3 })

  useEffect(() => {
    let current = true
    // Measure again in the real font. The new height moves the triggers below.
    document.fonts?.load('900 100px "Anybody Variable"').then(() => {
      if (!current || !root.current) return
      const { progress } = measured.current
      measured.current.width = 0
      draw(progress, root.current)
      ScrollTrigger.refresh()
    })
    return () => { current = false }
  }, [])

  return <h2 id={id} className="headline" ref={root}><span>{children}</span></h2>
}
