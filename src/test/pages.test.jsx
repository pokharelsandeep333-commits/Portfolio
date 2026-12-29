import { existsSync, readFileSync } from 'node:fs'
import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../App'
import { labNodes } from '../data/homelab'
import { findPage, inlineParts, pages } from '../data/pages'
import { projects } from '../data/projects'
import { buildPageHtml, pageStaticHtml } from '../../tools/pages.js'
import { injectStaticContent } from '../../tools/staticContent.js'

const plain = text => inlineParts(text).map(part => part.text).join('')
afterEach(() => { cleanup(); window.history.replaceState({}, '', '/') })

describe.each(pages)('project page $path', page => {
  it.each(['', '?view=afterglow'])('shows the whole write-up in one design (%s)', view => {
    window.history.replaceState({}, '', page.path + view)
    const { container } = render(<App />)
    expect(container.querySelector('#hero')).toBeNull()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(page.heading.join(' '))
    const text = container.querySelector('main').textContent
    for (const { title, blocks } of page.sections) {
      expect(screen.getByRole('heading', { level: 2, name: title })).toBeVisible()
      for (const block of blocks) {
        for (const line of [block.p, block.h, ...(block.list ?? []), ...(block.table?.rows.flat() ?? []), ...(block.flow?.flat() ?? [])].filter(Boolean)) {
          expect(text).toContain(plain(line))
        }
      }
    }
    if (page.image) {
      const shot = screen.getByAltText(page.image.alt)
      const files = [...container.querySelectorAll('.case-shot [src], .case-shot [srcset]')]
        .flatMap(el => [el.getAttribute('src'), ...(el.getAttribute('srcset')?.split(',') ?? [])]).filter(Boolean)
      expect(shot.getAttribute('srcset')).toContain('-2x.webp 2880w')
      for (const file of files) expect(existsSync('public' + file.trim().split(' ')[0])).toBe(true)
    }
    const nav = screen.getByRole('navigation', { name: 'Main navigation' })
    expect(within(nav).getByRole('link', { current: 'page' })).toHaveTextContent(page.nav)
    // The chosen design follows the visitor to the next page.
    for (const link of container.querySelectorAll('.page-shell a[href^="/"]')) {
      expect(link.getAttribute('href').includes('?view=afterglow')).toBe(view !== '')
    }
    const picker = screen.getByRole('navigation', { name: 'Portfolio design' })
    for (const link of within(picker).getAllByRole('link')) expect(link.pathname).toBe(page.path)
  })

  it('gets its own title, address, structured data and crawler text', () => {
    const html = buildPageHtml(injectStaticContent(readFileSync('index.html', 'utf8')), page)
    const url = 'https://sandeeppokharel.com.np' + page.path
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(doc.title).toBe(page.title)
    expect(doc.querySelector('link[rel=canonical]').getAttribute('href')).toBe(url)
    for (const name of ['meta[name=description]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) {
      expect(doc.querySelector(name).content).toBe(page.description)
    }
    expect(page.description.length).toBeLessThanOrEqual(160)
    const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)['@graph']
    expect(graph.map(item => item['@type'])).toEqual(['WebSite', 'Person', 'Article', 'BreadcrumbList'])
    expect(doc.querySelectorAll('h1')).toHaveLength(1)
    expect(doc.querySelector('#root').textContent).toContain(page.lead)
    expect(html).not.toContain('hero-static-lightning-poster')
  })

  it('is served, listed and linked', () => {
    const route = readFileSync('nginx/default.conf', 'utf8').match(/location ~ \^\/\(([^)]+)\)\$/)[1].split('|')
    expect(route).toContain(page.path.slice(1))
    expect(readFileSync('public/sitemap.xml', 'utf8')).toContain(`<loc>https://sandeeppokharel.com.np${page.path}</loc>`)
    expect(projects.filter(project => project.page === page.path)).toHaveLength(1)
  })

  it('has unique section ids, no dashes and no private addresses', () => {
    const ids = page.sections.map(({ id }) => id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(JSON.stringify(page)).not.toMatch(/[–—]|\b(?:\d{1,3}\.){3}\d{1,3}\b|\.ts\.net\b/)
    expect(pageStaticHtml(page)).not.toMatch(/<(?!\/?(main|header|section|article|h[123]|p|ul|ol|li|strong|code|table|tr|th|td|a)[ >])/)
  })
})

it('links only to project pages that exist', () => {
  const links = Object.values(labNodes).flatMap(node => node.links).map(link => link.href).filter(href => href.startsWith('/'))
  const inText = JSON.stringify(pages).match(/\]\(\/[^)]+\)/g).map(link => link.slice(2, -1))
  const fromPages = pages.flatMap(page => page.links).map(link => link.href).filter(href => href.startsWith('/') && !href.includes('#'))
  for (const href of [...links, ...inText, ...fromPages, ...projects.map(project => project.page).filter(Boolean)]) expect(findPage(href)).toBeDefined()
})
