import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './index.css'
import { isScrollcraft } from './view'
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

// Only load the selected layout and its styles. The footer links start a
// fresh document so the two sets of global hero styles never compete.
const layout = isScrollcraft ? import('./scrollcraft') : import('./classic')
if (isScrollcraft) document.querySelector('link[rel="icon"]').href = '/scrollcraft.svg'

layout.then(components => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App layout={components} />
    </StrictMode>,
  )
})
