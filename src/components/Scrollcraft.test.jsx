import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { projects } from '../data/projects'
import Projects from './Projects'
import ResumeView from './ResumeView'
import Skills from './Skills'

vi.mock('../view', () => ({ isScrollcraft: true }))

it('filters projects and keeps the full write-up in each set of build notes', () => {
  render(<Projects />)
  const filters = within(screen.getByRole('group', { name: 'Filter projects' }))
  fireEvent.click(filters.getByRole('button', { name: /Security/ }))
  const security = projects.filter(p => p.category === 'Security')
  expect(screen.getAllByRole('article')).toHaveLength(security.length)
  for (const project of security) {
    const card = within(screen.getByRole('article', { name: 'Project: ' + project.title }))
    expect(card.getByText(project.summary)).toBeVisible()
    expect(card.getByText(project.description)).not.toBeVisible()
    fireEvent.click(card.getByText('Build notes'))
    expect(card.getByText(project.description)).toBeVisible()
  }
  fireEvent.click(filters.getByRole('button', { name: /All/ }))
  expect(screen.getAllByRole('article')).toHaveLength(projects.length)
})

it('narrows the skills list and restores all skills', () => {
  render(<Skills />)
  const count = screen.getAllByRole('listitem').length
  const toggle = screen.getByRole('button', { name: 'Core skills only' })
  fireEvent.click(toggle)
  expect(screen.getAllByRole('listitem').length).toBeLessThan(count)
  fireEvent.click(toggle)
  expect(screen.getAllByRole('listitem')).toHaveLength(count)
})

it('offers a file download and shortcuts to existing resume sections', () => {
  render(<ResumeView onClose={vi.fn()} />)
  const pdf = screen.getByRole('link', { name: 'Download PDF' })
  expect(pdf).toHaveAttribute('download')
  expect(pdf).toHaveAttribute('href', '/Sandeep-Pokharel-Resume.pdf')
  const links = within(screen.getByRole('navigation', { name: 'Resume sections' }))
  for (const button of links.getAllByRole('button')) {
    const section = screen.getByRole('heading', { name: button.textContent }).closest('section')
    section.scrollIntoView = vi.fn()
    fireEvent.click(button)
    expect(section.scrollIntoView).toHaveBeenCalledOnce()
  }
})
