import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useMotion } from '../hooks/useMotion'

/**
 * Draws a scene from scroll progress. `draw(progress, element)` runs with 0 to 1
 * while the element crosses `start` to `end`, and again whenever it is resized.
 * With site animations paused it runs once with `still`, the finished picture.
 */
export function useScrub(ref, draw, { start, end, still = 1, smooth = .4 }) {
  const motion = useMotion()
  const latest = useRef(draw)
  useLayoutEffect(() => { latest.current = draw })

  useLayoutEffect(() => {
    const element = ref.current
    const state = { progress: motion ? 0 : still }
    const render = () => latest.current(state.progress, element)
    render()
    const observer = new ResizeObserver(render)
    observer.observe(element)
    const context = motion && gsap.context(() => {
      gsap.to(state, {
        progress: 1, ease: 'none', onUpdate: render,
        scrollTrigger: { trigger: element, start, end, scrub: smooth, invalidateOnRefresh: false },
      })
    })
    return () => {
      observer.disconnect()
      if (context) context.revert()
    }
  }, [ref, motion, start, end, still, smooth])
}

/** Runs a callback for element size changes, starting with the current size. */
export function useResize(ref, callback) {
  const latest = useRef(callback)
  useLayoutEffect(() => { latest.current = callback })
  useEffect(() => {
    const observer = new ResizeObserver(() => latest.current(ref.current))
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [ref])
}

export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
/** Progress of one part inside a longer scene. */
export const span = (progress, from, to) => clamp((progress - from) / (to - from))
export const mix = (from, to, amount) => from + (to - from) * amount
export const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
export const easeOut = t => 1 - (1 - t) ** 3
