import { readFileSync } from 'node:fs'
import { cleanup, createEvent, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import App from '../App'
import { homeTitle, pages } from '../data/pages'

const heading = () => screen.getByRole('heading', { level: 1 })
const menu = () => within(screen.getByRole('navigation', { name: 'Main navigation' }))
const canonical = () => document.querySelector('link[rel=canonical]').getAttribute('href')

beforeEach(() => { document.head.innerHTML = '<link rel="canonical" href="https://sandeeppokharel.com.np/" />' })
afterEach(() => { cleanup(); window.history.replaceState(null, '', '/'); document.body.scrollTop = 0 })

describe.each(['', '?view=afterglow'])('moving between pages (%s)', view => {
  it('swaps the page in place and comes back to the same spot', async () => {
    window.history.replaceState(null, '', '/' + view)
    render(<App />)
    const shell = document.querySelector('.page-shell')
    document.body.scrollTop = 4200

    for (const page of pages) {
      const link = page === pages[0]
        ? screen.getByRole('link', { name: 'SandeepCloud: full write-up' })
        : menu().getByRole('link', { name: page.nav })
      expect(fireEvent.click(link)).toBe(false)
      expect(window.location.pathname + window.location.search).toBe(page.path + view)
      expect(heading()).toHaveTextContent(page.heading.join(' '))
      expect(heading()).toHaveFocus()
      expect(document.title).toBe(page.title)
      expect(canonical()).toBe('https://sandeeppokharel.com.np' + page.path)
      expect(menu().getByRole('link', { current: 'page' })).toHaveTextContent(page.nav)
      expect(document.body.scrollTop).toBe(0)
      expect(document.querySelector('.page-shell')).toBe(shell)
    }

    window.history.go(-pages.length)
    await waitFor(() => expect(document.querySelector('#hero')).not.toBeNull())
    expect(document.body.scrollTop).toBe(4200)
    expect(document.title).toBe(homeTitle)
    expect(canonical()).toBe('https://sandeeppokharel.com.np/')
  })

  it('opens a home section from a project page', () => {
    window.history.replaceState(null, '', pages[0].path + view)
    render(<App />)
    fireEvent.click(menu().getByRole('link', { name: 'Projects' }))
    expect(window.location.hash).toBe('#projects')
    expect(document.querySelector('#projects')).toHaveFocus()
  })

  it('leaves new tabs, other sites and the design switch to the browser', () => {
    window.history.replaceState(null, '', pages[0].path + view)
    render(<App />)
    const click = (link, init) => {
      const event = createEvent.click(link, init)
      // Read the app's decision, then stop jsdom from following the link.
      let taken
      window.addEventListener('click', e => { taken = e.defaultPrevented; e.preventDefault() }, { once: true })
      fireEvent(link, event)
      return taken
    }
    expect(click(menu().getByRole('link', { name: 'Home SOC' }), { ctrlKey: true })).toBe(false)
    expect(click(screen.getByRole('link', { name: 'Read the code on GitHub' }))).toBe(false)
    for (const link of within(screen.getByRole('navigation', { name: 'Portfolio design' })).getAllByRole('link')) {
      expect(click(link)).toBe(false)
    }
    expect(window.location.pathname).toBe(pages[0].path)
  })
})

it('finishes the entrances already passed and leaves the rest to scrolling', () => {
  const animation = paused => ({ paused: () => paused, progress: vi.fn() })
  const [passed, waiting, followsScroll, eased] = [animation(false), animation(true), animation(true), animation(true)]
  // The shapes GSAP returns: `scrub: true` has no tween and gives 0.
  ScrollTrigger.getAll.mockReturnValueOnce([
    { vars: { once: true }, animation: passed },
    { vars: { once: true }, animation: waiting },
    { vars: { scrub: true }, animation: followsScroll, getTween: () => 0 },
    { vars: { scrub: .35 }, animation: animation(true), getTween: () => eased },
    { vars: {} },
  ])
  window.history.replaceState(null, '', pages[0].path)
  render(<App />)
  fireEvent.click(menu().getByRole('link', { name: 'Projects' }))
  expect(passed.progress).toHaveBeenCalledWith(1)
  expect(eased.progress).toHaveBeenCalledWith(1)
  for (const { progress } of [waiting, followsScroll]) expect(progress).not.toHaveBeenCalled()
  expect(document.querySelector('#projects')).toHaveFocus()
})

it('returns to the title the home page is built with', () => {
  const doc = new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html')
  expect(homeTitle).toBe(doc.title)
})
