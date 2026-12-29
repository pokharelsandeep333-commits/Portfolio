import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { findPage, homeTitle } from '../data/pages'
import { isAfterglow } from '../design'
import { motionEnabled } from './useMotion'

const site = 'https://sandeeppokharel.com.np'

// The home intro plays when the site loads, not when a visitor returns to it.
let moved = false
export const arrivedFromSite = () => moved

let release = () => {}

// Go to a saved position, else the #section in the address, else the top. The
// homelab map can load later and change the height above the projects: hold the
// position until that settles or the visitor scrolls.
function settle(top) {
  release()
  const target = top === undefined && document.getElementById(window.location.hash.slice(1))
  const align = () => {
    if (target) target.scrollIntoView({ behavior: 'instant' })
    else document.body.scrollTop = top ?? 0
  }
  align()
  if ((target || top) && window.ResizeObserver) {
    const observer = new ResizeObserver(align)
    const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    const timer = setTimeout(() => stop(), 4000)
    const stop = () => {
      release = () => {}
      observer.disconnect()
      clearTimeout(timer)
      inputs.forEach(name => window.removeEventListener(name, stop))
    }
    release = stop
    observer.observe(document.querySelector('.page-shell'))
    inputs.forEach(name => window.addEventListener(name, stop, { passive: true }))
  }
  return target
}

// Sections above the reader have already made their entrance: show them
// finished, so the page fades in once and nothing fades in again after it.
function finishEntrances() {
  const triggers = ScrollTrigger.getAll().map(trigger => [trigger, trigger.animation])
  ScrollTrigger.refresh()
  document.body.dispatchEvent(new Event('scroll'))
  for (const [trigger, animation] of triggers) {
    // `scrub: true` follows the scroll directly and has no tween: getTween() is 0.
    if (trigger.vars.scrub) (trigger.getTween() || null)?.progress(1)
    else if (animation && !animation.paused()) animation.progress(1)
  }
  // The menu too, when it belongs on screen at this position.
  document.querySelector('.navbar-pill')?.getAnimations?.().forEach(animation => animation.finish())
}

function describe(path) {
  const page = findPage(path)
  document.title = page?.title ?? homeTitle
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', site + (page?.path ?? '/'))
}

// The home page and the project pages share one app, so a link between them
// swaps the content in place. New tabs, files, other sites and the design
// switch stay ordinary links.
export function useSiteNavigation() {
  const [path, setPath] = useState(() => window.location.pathname)

  useEffect(() => {
    const positions = new Map()
    let key = window.history.state?.key
    let shown = window.location.pathname

    function show({ top, focus }) {
      moved = true
      shown = window.location.pathname
      describe(shown)
      const swap = () => {
        flushSync(() => setPath(window.location.pathname))
        const target = settle(top)
        finishEntrances()
        if (!focus) return
        const start = target || document.querySelector('h1')
        start?.setAttribute('tabindex', '-1')
        start?.focus({ preventScroll: true })
      }
      if (!document.startViewTransition || !motionEnabled()) return swap()
      // A newer click cuts the current fade short, which rejects `ready`.
      document.startViewTransition(swap).ready.catch(() => {})
    }

    function onClick(event) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest?.('a[href]')
      if (!link || link.target || link.hasAttribute('download') || link.origin !== window.location.origin) return
      if (link.pathname === shown || !(link.pathname === '/' || findPage(link.pathname))) return
      if ((new URLSearchParams(link.search).get('view') === 'afterglow') !== isAfterglow()) return
      event.preventDefault()
      positions.set(key, document.body.scrollTop)
      key = `${Date.now()}-${positions.size}`
      window.history.pushState({ key }, '', link.href)
      show({ focus: true })
    }

    function onPopState(event) {
      positions.set(key, document.body.scrollTop)
      key = event.state?.key
      if (window.location.pathname !== shown) show({ top: positions.get(key) })
    }

    if (window.location.hash) settle()
    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPopState)
    return () => {
      release()
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  return path
}
