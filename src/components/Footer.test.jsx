import { afterEach, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'

afterEach(() => {
  window.history.replaceState(null, '', '/')
  vi.resetModules()
})

it.each([
  ['/', 'Classic'],
  ['/?view=unknown', 'Classic'],
  ['/?view=scrollcraft#projects', 'Scrollcraft'],
])('selects the expected footer design at %s', async (url, current) => {
  window.history.replaceState(null, '', url)
  const { default: Footer } = await import('./Footer')
  render(<Footer />)
  const switcher = within(screen.getByRole('navigation', { name: 'Portfolio design' }))
  expect(switcher.getByRole('link', { current: 'page' })).toHaveTextContent(current)
  expect(switcher.getByRole('link', { name: 'Classic' })).toHaveAttribute('href', '/')
  expect(switcher.getByRole('link', { name: 'Scrollcraft' })).toHaveAttribute('href', '/?view=scrollcraft')
})
