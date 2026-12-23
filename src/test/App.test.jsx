import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import App from '../App'

describe('Portfolio App', () => {
  it('renders without crashing', () => {
    render(<App />)
    expect(document.body).toBeTruthy()
  })

  it('has a visible heading', () => {
    render(<App />)
    // Looking for Sandeep's name in the portfolio (returns array if multiple)
    const headings = screen.getAllByText(/sandeep/i)
    expect(headings.length).toBeGreaterThan(0)
  })

  it('scrolls <html> back to the top after every ScrollTrigger refresh', () => {
    const scrollTo = vi.fn()
    document.documentElement.scrollTo = scrollTo
    render(<App />)
    const [, onRefresh] = ScrollTrigger.addEventListener.mock.calls.findLast(([name]) => name === 'refresh')
    onRefresh()
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' })
    delete document.documentElement.scrollTo
  })
})
