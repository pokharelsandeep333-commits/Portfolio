import { useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useMotion } from '../hooks/useMotion'
import { BARS } from './bars'
import { glyphPath } from './glyphs'
import { go } from './go'
import { ease, mix, span, useResize } from './useScrub'

/**
 * The seven bars with a letter of the first name in each. The bar under the
 * pointer widens and its letter stretches with it. The bars repeat the links in
 * the top strip, so they are hidden from assistive technology.
 */
export default function NameBars({ handle, strip = 0, tall = .3, onOpenResume }) {
  const root = useRef(null)
  const motion = useMotion()
  // width: share of each bar. grown: how far the letters have stretched (intro).
  const state = useRef({ width: BARS.map(() => 1), grown: 1, flip: 0 })

  function draw() {
    const { width, grown, flip } = state.current
    const bars = root.current.children
    const W = root.current.clientWidth
    const H = root.current.clientHeight
    if (!W) return
    const total = width.reduce((sum, value) => sum + value, 0)
    const cap = Math.min((H - strip) * tall, W * .19 + 70)
    // In the hero the top strip is part of the bars, so its links lean with them.
    const links = strip ? document.querySelectorAll('.strip nav a') : []
    let left = 0
    BARS.forEach((bar, i) => {
      const element = bars[i]
      const wide = W * width[i] / total
      // Overlap by half a pixel so no hairline shows between two bars.
      element.style.left = left + 'px'
      element.style.width = wide + .5 + 'px'
      links[i]?.style.setProperty('--lean', width[i])
      left += wide
      const pad = Math.max(3, wide * .045)
      const letterWidth = (wide - pad * 2) * mix(.28, 1, grown)
      const path = element.querySelector('path')
      path.setAttribute('d', glyphPath(bar.letter, letterWidth, cap))
      path.setAttribute('transform', `translate(${pad} ${strip + pad * .8})`)
      const turn = ease(span(flip, i * .075, .55 + i * .075))
      element.style.transform = turn ? `rotateY(${-180 * turn}deg)` : ''
    })
  }

  useResize(root, draw)
  useLayoutEffect(draw)

  useImperativeHandle(handle, () => ({
    root: root.current,
    set(values) {
      Object.assign(state.current, values)
      draw()
    },
  }))

  function lean(index) {
    const { width, flip } = state.current
    if (!motion || flip) index = -1
    const target = Object.fromEntries(BARS.map((_, i) => [i, i === index ? 1.75 : 1]))
    gsap.to(width, { ...target, duration: .7, ease: 'power3.out', overwrite: true, onUpdate: draw })
  }

  return (
    <div className="name-bars" ref={root} aria-hidden="true" onPointerLeave={() => lean(-1)}>
      {BARS.map((bar, i) => (
        <div className="name-bar" key={bar.id} style={{ '--bar': bar.color }}
          onPointerEnter={event => { if (event.pointerType === 'mouse') lean(i) }}
          onClick={() => bar.id === 'resume' && onOpenResume ? onOpenResume() : go(bar.id)}>
          <span className="bar-front"><svg><path /></svg></span>
          <span className="bar-back" />
        </div>
      ))}
    </div>
  )
}
