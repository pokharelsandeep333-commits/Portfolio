import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AfterglowPage from './AfterglowPage'
import { projects } from '../data/projects'
import { about, education, experience, skills } from '../data/skills'
import { labNodes, labRoutes } from '../data/homelab'

const show = () => render(<AfterglowPage onOpenResume={vi.fn()} onToggleTerminal={vi.fn()} />)

// jsdom has no WebGL, so these run against the page a browser without 3D gets.
describe('Afterglow page', () => {
  afterEach(() => { delete document.documentElement.dataset.motion })

  it('falls back to the plain portrait without WebGL and still reports ready', () => {
    const ready = vi.fn()
    window.addEventListener('portfolio:hero-ready', ready, { once: true })
    const { container } = show()
    expect(container.querySelector('.afterglow')).toHaveAttribute('data-stage', 'photo')
    expect(screen.getAllByAltText('Illustrated portrait of Sandeep Pokharel')[0]).toHaveAttribute('src', '/hero-portrait.webp')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sandeep Pokharel')
    expect(ready).toHaveBeenCalledOnce()
  })

  it('shows every project with its full text, stack and links', () => {
    show()
    for (const project of projects) {
      const card = screen.getByRole('article', { name: `Project: ${project.title}` })
      for (const text of [project.description, ...project.highlights, project.stack.join(' · ')]) {
        expect(within(card).getByText((_, el) => el.matches('p, li') && el.textContent === text)).toBeInTheDocument()
      }
      expect([...card.querySelectorAll('a[aria-label]')].map(a => a.getAttribute('href')))
        .toEqual([project.demo, project.github].filter(Boolean))
    }
  })

  it('shows the bio, jobs, education and every skill from the data files', () => {
    const { container } = show()
    const texts = [
      ...about.bio, ...experience.flatMap(job => [job.role, ...job.bullets]),
      ...education.map(item => item.degree), ...skills.flatMap(group => [group.category, group.items.join(', ')]),
    ]
    for (const text of texts) expect(container).toHaveTextContent(text, { normalizeWhitespace: false })
  })

  it('opens a homelab route and any single service', () => {
    const { container } = show()
    const route = labRoutes.find(item => item.id === 'security')
    fireEvent.click(screen.getByRole('button', { name: route.label }))
    expect(container.querySelector('.service h3')).toHaveTextContent(labNodes[route.selected].name)
    expect(screen.getByText(route.summary)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: labNodes.jellyfin.name }))
    expect(container.querySelector('.service')).toHaveTextContent(labNodes.jellyfin.description)
  })

  it('has its own pause button and ignores the system animation setting', () => {
    const original = window.matchMedia
    window.matchMedia = key => ({ ...original(key), matches: key.includes('prefers-reduced-motion') })
    try {
      show()
      fireEvent.click(screen.getByRole('button', { name: 'Pause site animations' }))
      expect(document.documentElement.dataset.motion).toBe('paused')
      expect(localStorage.getItem('portfolio-motion')).toBe('paused')
      fireEvent.click(screen.getByRole('button', { name: 'Play site animations' }))
      expect(document.documentElement.dataset.motion).toBe('playing')
    } finally {
      window.matchMedia = original
    }
  })

  it('opens the menu and closes it with Escape', () => {
    const { container } = show()
    const trigger = container.querySelector('.topbar-menu')
    fireEvent.click(trigger)
    expect(container.querySelector('.topbar nav')).toHaveClass('is-open')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(container.querySelector('.topbar nav')).not.toHaveClass('is-open')
    expect(trigger).toHaveFocus()
  })
})
