// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { buildLlmsTxt } from '../../tools/llmsTxt.js'
import { projects } from '../data/projects.js'
import { about } from '../data/skills.js'

describe('llms.txt', () => {
  const text = buildLlmsTxt()

  it('follows the llms.txt shape: H1 name, then a blockquote summary', () => {
    const lines = text.split('\n')
    expect(lines[0]).toBe(`# ${about.name}`)
    expect(lines[2]).toMatch(/^> /)
  })

  it('lists every project from src/data', () => {
    for (const project of projects) expect(text).toContain(project.title)
  })

  it('contains no em or en dashes', () => {
    expect(text).not.toMatch(/[–—]/)
  })
})
