import { MoonStar, Sun } from 'lucide-react'
import { designHref } from '../design'

export default function Footer() {
  return (
    <footer className="foot">
      <p>© {new Date().getFullYear()} Sandeep Pokharel. Built with React, Three.js and Vite.</p>
      <nav aria-label="Portfolio design">
        <a href={designHref(false)}><Sun size={16} aria-hidden="true" /> Classic</a>
        <a href={designHref(true)} aria-current="page"><MoonStar size={16} aria-hidden="true" /> Afterglow</a>
      </nav>
    </footer>
  )
}
