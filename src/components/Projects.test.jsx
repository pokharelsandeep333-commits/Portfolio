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
        expect(within(card).getByText((_, el) => el.matches('p, li') && el.textContent === text)).toBeVisible()
      }
      expect([...card.querySelectorAll('a[aria-label]')].map((a) => a.getAttribute('href')))
        .toEqual([project.page, project.github, project.demo].filter(Boolean))
    }
  })

  it('links the DNS server address inside its last highlight', () => {
    render(<Projects />)
    const link = screen.getByRole('link', { name: 'dns.sandeeppokharel.com.np' })
    expect(link).toHaveAttribute('href', 'https://dns.sandeeppokharel.com.np/')
    expect(link.closest('li')).toHaveTextContent('Anyone can use it for free. Open dns.sandeeppokharel.com.np, pick your device')
  })

  it('links Nextcloud to its own address, not the portfolio', () => {
    expect(projects.find((p) => p.title === 'Nextcloud').demo).toBe('https://drive.sandeeppokharel.com.np/')
  })
})
