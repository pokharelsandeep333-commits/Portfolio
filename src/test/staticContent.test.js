// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildStaticHtml, injectStaticContent } from '../../tools/staticContent.js'
import { projects } from '../data/projects.js'
import { about, experience } from '../data/skills.js'

describe('build-time static content', () => {
  const html = buildStaticHtml()

  it('fills the empty #root in index.html', () => {
    const page = injectStaticContent(readFileSync('index.html', 'utf8'))
    expect(page).toContain(`<div id="root"><main class="static-summary"><header><h1>${about.name}</h1>`)
  })

  it('fails the build if the root marker disappears', () => {
    expect(() => injectStaticContent('<div id="app"></div>')).toThrow(/not found/)
  })

  it('has one h1 and every project with its links', () => {
    expect(html.match(/<h1>/g)).toHaveLength(1)
    for (const project of projects) {
      expect(html).toContain(`<h3>${project.title}</h3>`)
      for (const href of [project.demo, project.github].filter(Boolean)) expect(html).toContain(`href="${href}"`)
    }
    for (const job of experience) expect(html).toContain(`<h3>${job.role}</h3>`)
  })

  it('escapes data text so it cannot inject markup', () => {
    // Only the generator's own tags may appear; any `<` from data is escaped.
    expect(html).not.toMatch(/<(?!\/?(main|header|section|article|h[123]|p|ul|li|strong|a)[ >])/)
  })

  it('contains no em or en dashes', () => {
    expect(html).not.toMatch(/[–—]/)
  })
})
