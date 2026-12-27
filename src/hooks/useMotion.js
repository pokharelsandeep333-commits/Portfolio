import { isAfterglow } from '../design'
import { useSyncExternalStore } from 'react'

// The site has its own switch, independent of OS animation effects.
const key = 'portfolio-motion'
try {
  if (isAfterglow() && localStorage.getItem(key) === 'paused') document.documentElement.dataset.motion = 'paused'
} catch { /* Private browsing can block storage. */ }

export const motionEnabled = () => document.documentElement.dataset.motion !== 'paused'
export const scrollBehavior = () => motionEnabled() ? 'smooth' : 'instant'

function subscribe(callback) {
  window.addEventListener('portfolio:motion', callback)
  return () => window.removeEventListener('portfolio:motion', callback)
}

export function toggleMotion() {
  const mode = motionEnabled() ? 'paused' : 'playing'
  document.documentElement.dataset.motion = mode
  try { localStorage.setItem(key, mode) } catch { /* Use this tab only. */ }
  window.dispatchEvent(new Event('portfolio:motion'))
}

export function useMotion() {
  return useSyncExternalStore(subscribe, motionEnabled)
}
