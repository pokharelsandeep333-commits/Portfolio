import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Projects from './Projects'
import { projects } from '../data/projects'

const card = (project) => screen.getByRole('article', { name: `Project: ${project.title}` })

describe('Projects', () => {
  it('shows the four lead projects first, then the rest as rows', () => {
    render(<Projects />)
    expect(projects.filter((p) => p.featured).map((p) => p.title)).toEqual([
      'Home SOC Lab (Wazuh SIEM)', 'ShiftSentry', 'Private RAG Search Engine', 'SandeepCloud',
    ])
    expect(screen.getAllByRole('article').map((el) => el.getAttribute('aria-label')))
      .toEqual(projects.map((p) => `Project: ${p.title}`))
  })

  it('keeps every description, highlight and link in the page, closed by default', () => {
    render(<Projects />)
    for (const project of projects) {
      const el = card(project)
      expect(el.querySelector('details').open).toBe(false)
      for (const text of [project.summary, project.description, ...project.highlights]) {
        expect(within(el).getByText(text)).toBeInTheDocument()
      }
      const hrefs = [...el.querySelectorAll('a')].map((a) => a.getAttribute('href'))
      expect(hrefs).toEqual([project.github, project.demo].filter(Boolean))
    }
  })

  it('shows three highlights on a lead card and puts the rest behind More details', () => {
    render(<Projects />)
    for (const project of projects.filter((p) => p.featured)) {
      const details = card(project).querySelector('details')
      project.highlights.forEach((text, i) => {
        expect(details.contains(within(card(project)).getByText(text))).toBe(i >= 3)
      })
    }
  })

  it('links SandeepCloud to its own address, not the portfolio', () => {
    expect(projects.find((p) => p.title === 'SandeepCloud').demo).toBe('https://drive.sandeeppokharel.com.np/')
  })
})
