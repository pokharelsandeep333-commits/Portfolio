import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '@fontsource-variable/inter'
import '@fontsource-variable/outfit'
import './index.css'
import { isAfterglow } from './design'
import classicStyles from './classic.css?inline'
import afterglowStyles from './afterglow.css?inline'
import App from './App.jsx'

// Register GSAP plugins globally — must happen before any component mounts
gsap.registerPlugin(ScrollTrigger)

// Global GSAP defaults for performance
gsap.defaults({ ease: 'power3.out' })

// ScrollTrigger global settings
ScrollTrigger.config({
  // Prevents jitter/flicker on some browsers
  ignoreMobileResize: true,
})

ScrollTrigger.defaults({
  scroller: document.body,
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <style>{isAfterglow() ? afterglowStyles : classicStyles}</style>
    <App />
  </StrictMode>,
)
