import { fireEvent, render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import App from '../App'

describe('Portfolio App', () => {
  it('offers a single layout with no design switch', () => {
    render(<App />)
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeVisible()
    expect(screen.queryByRole('navigation', { name: 'Portfolio design' })).toBeNull()
  })

  it('keeps the desktop page usable alongside chat and closes on Escape', () => {
    const { container } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Chat with Digital Sandeep' }))
    expect(document.body).toHaveClass('chat-open')
    expect(container.querySelector('.page-shell')).not.toHaveAttribute('inert')
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'false')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(document.body).not.toHaveClass('chat-open')
    expect(screen.queryByRole('dialog')).toBeNull()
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
