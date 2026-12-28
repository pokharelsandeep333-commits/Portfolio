// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { buildFigure, figures } from './shapes'
import { labGroup } from './lab'
import { labNodes } from '../../data/homelab'

describe('Afterglow figures', () => {
  // The scene moves one fixed set of blocks between figures, so each figure has to use exactly that
  // many. A block left over (size 0) shows that the figure was not cut short to fit. The face and
  // the monogram read pixels from a canvas, which only a browser has.
  it.each(Object.keys(figures).filter(name => name !== 'face' && name !== 'monogram'))('builds %s from exactly the available blocks', name => {
    for (const count of [4096, 8192]) {
      const blocks = buildFigure(name, count)
      expect(blocks).toHaveLength(count)
      expect(blocks.every(({ p, s, c }) => [...p, s, ...c].every(Number.isFinite))).toBe(true)
      expect(blocks.some(({ s }) => s === 0)).toBe(true)
    }
  })

  it('has a spot in the homelab for every service', () => {
    for (const id of Object.keys(labNodes)) expect(labGroup[id], id).toBeGreaterThan(0)
  })
})
