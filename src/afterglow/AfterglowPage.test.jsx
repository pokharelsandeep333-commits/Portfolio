import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AfterglowPage from './AfterglowPage'
import { projects } from '../data/projects'
import { about, education, experience, skills } from '../data/skills'

const show = props => render(<AfterglowPage onOpenResume={vi.fn()} onToggleTerminal={vi.fn()} {...props} />)

describe('Afterglow page', () => {
  afterEach(() => {
    delete document.documentElement.dataset.motion
    localStorage.clear()
  })

  it('introduces Sandeep with the portrait, a name and a title', () => {
    show()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sandeep Pokharel')
    expect(screen.getByAltText('Illustrated portrait of Sandeep Pokharel')).toHaveAttribute('src', '/hero-portrait.webp')
    expect(screen.getAllByText(about.title).length).toBeGreaterThan(0)
  })

  it('shows every project with its full text, stack and links', () => {
    show()
    for (const project of projects) {
      const report = screen.getByRole('article', { name: `Project: ${project.title}` })
      for (const text of [project.description, ...project.highlights, 'Built with ' + project.stack.join(', ')]) {
        expect(within(report).getByText((_, element) => element.matches('p, li') && element.textContent === text)).toBeInTheDocument()
      }
      expect([...report.querySelectorAll('a[aria-label]')].map(link => link.getAttribute('href')))
        .toEqual([project.demo, project.github].filter(Boolean))
    }
  })

  it('shows the bio, jobs, education and every skill from the data files', () => {
    const { container } = show()
    const text = container.textContent.replace(/\s+/g, ' ')
    const expected = [
      ...about.bio, ...experience.flatMap(job => [job.role, ...job.bullets]),
      ...education.flatMap(item => [item.degree, ...item.bullets]), ...skills.flatMap(group => [group.category, ...group.items]),
    ]
    for (const line of expected) expect(text).toContain(line)
  })

  it('uses no em or en dashes', () => {
    const { container } = show()
    expect(container.textContent).not.toMatch(/[\u2013\u2014]/)
  })

  it('reports ready at once when paused, and its own button brings motion back', () => {
    document.documentElement.dataset.motion = 'paused'
    const ready = vi.fn()
    window.addEventListener('portfolio:hero-ready', ready, { once: true })
    show()
    expect(ready).toHaveBeenCalledOnce()
    fireEvent.click(screen.getAllByRole('button', { name: 'Play site animations' })[0])
    expect(document.documentElement.dataset.motion).toBe('playing')
    expect(localStorage.getItem('portfolio-motion')).toBe('playing')
  })

  it('opens the résumé from the top strip', () => {
    const onOpenResume = vi.fn()
    show({ onOpenResume })
    fireEvent.click(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'Résumé' }))
    expect(onOpenResume).toHaveBeenCalledOnce()
  })

  it('opens the phone menu and closes it with Escape', () => {
    const { container } = show()
    const trigger = screen.getByRole('button', { name: 'Open menu' })
    fireEvent.click(trigger)
    expect(container.querySelector('.strip')).toHaveClass('is-open')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(container.querySelector('.strip')).not.toHaveClass('is-open')
    expect(trigger).toHaveFocus()
  })

  it('lights one group of keys at a time', () => {
    show()
    const [first, second] = skills
    fireEvent.click(screen.getByRole('button', { name: first.category }))
    fireEvent.click(screen.getByRole('button', { name: second.category }))
    expect(screen.getByRole('button', { name: first.category })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: second.category })).toHaveAttribute('aria-pressed', 'true')
  })

  it('puts the visitor on the second screen as they type', () => {
    const { container } = show()
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Ada Lovelace' } })
    expect(container.querySelector('.screen-guest b')).toHaveTextContent('AL')
    expect(container.querySelector('.screen-guest strong')).toHaveTextContent('Ada Lovelace')
  })
})
