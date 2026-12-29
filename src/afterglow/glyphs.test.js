import { describe, expect, it } from 'vitest'
import { BARS, PATCHES } from './bars'
import { glyphPath } from './glyphs'

const right = path => Math.max(...path.match(/-?[\d.]+ -?[\d.]+/g).map(pair => Number(pair.split(' ')[0])))

describe('test card letters', () => {
  it('spells the name, one letter to a bar', () => {
    expect(BARS.map(bar => bar.letter).join('')).toBe('SANDEEP')
    expect(PATCHES.map(patch => patch.letter).join('')).toBe('POKHAREL')
  })

  it('fills the given width at any stretch', () => {
    for (const { letter } of [...BARS, ...PATCHES]) {
      for (const width of [20, 120, 260, 600]) {
        const reach = right(glyphPath(letter, width, 200))
        expect(reach).toBeGreaterThan(width * .93)
        expect(reach).toBeLessThan(width * 1.07)
      }
    }
  })
})
