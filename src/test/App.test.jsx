import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import App from '../App'

describe('Portfolio App', () => {
  it.each([
    ['/', 'Classic'], ['/?view=unknown', 'Classic'], ['/?view=afterglow', 'Afterglow'],
  ])('opens %s in %s with both choices at the bottom', async (url, current) => {
    window.history.replaceState({}, '', url)
    try {
      const { container } = render(<App />)
      const footer = within(await screen.findByRole('contentinfo'))
      const picker = within(footer.getByRole('navigation', { name: 'Portfolio design' }))
      expect(picker.getByRole('link', { current: 'page' })).toHaveTextContent(current)
      expect(picker.getByRole('link', { name: 'Classic' }).search).toBe('')
      expect(picker.getByRole('link', { name: 'Afterglow' }).search).toBe('?view=afterglow')
      expect(container.querySelectorAll('#hero')).toHaveLength(1)
      expect(container.querySelector('.navbar-pill') !== null).toBe(current === 'Classic')
      expect(container.querySelector('.afterglow') !== null).toBe(current === 'Afterglow')
    } finally {
      window.history.replaceState({}, '', '/')
    }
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

  it('slides the desktop layout even when system animation effects are off', () => {
    const original = window.matchMedia
    window.matchMedia = key => ({
      ...original(key), matches: key.includes('prefers-reduced-motion'),
    })
    try {
      const { container } = render(<App />)
      const portrait = container.querySelector('.hero-video')
      portrait.getBoundingClientRect = () => ({
        left: document.body.classList.contains('chat-open') ? 200 : 400,
        top: 20, bottom: 320, width: 400, height: 300,
      })
      portrait.animate = vi.fn(() => ({ cancel: vi.fn() }))
      fireEvent.click(screen.getByRole('button', { name: 'Chat with Digital Sandeep' }))
      expect(portrait.animate).toHaveBeenCalledOnce()
      fireEvent.keyDown(document, { key: 'Escape' })
      expect(portrait.animate).toHaveBeenCalledTimes(2)
    } finally {
      window.matchMedia = original
    }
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
