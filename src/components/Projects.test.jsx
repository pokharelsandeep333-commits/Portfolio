import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Projects from './Projects'
import { projects } from '../data/projects'

describe('Projects', () => {
  it('shows every project as a full card with its text and links', () => {
    render(<Projects />)
    for (const project of projects) {
      const card = screen.getByRole('article', { name: `Project: ${project.title}` })
      for (const text of [project.description, ...project.highlights]) {
        expect(within(card).getByText(text)).toBeVisible()
      }
      expect([...card.querySelectorAll('a')].map((a) => a.getAttribute('href')))
        .toEqual([project.github, project.demo].filter(Boolean))
    }
  })

  it('links SandeepCloud to its own address, not the portfolio', () => {
    expect(projects.find((p) => p.title === 'SandeepCloud').demo).toBe('https://drive.sandeeppokharel.com.np/')
  })
})
