import { useRef, useState } from 'react'
import { skills } from '../data/skills'
import { BARS } from './bars'
import Headline from './Headline'
import Seam from './Seam'
import { easeOut, mix, span, useScrub } from './useScrub'

// Lets long names wrap at a sensible place on a small key.
const breakable = name => name.endsWith('.js') ? <>{name.slice(0, -3)}<wbr />.js</> : name

/**
 * The control deck: one key per tool, and a colored key for each group. The
 * deck tips up from the desk as it scrolls in, and its keys light in order.
 */
export default function Deck() {
  const [lit, setLit] = useState('')
  const deck = useRef(null)
  useScrub(deck, (progress, element) => {
    const body = element.firstElementChild
    const up = easeOut(span(progress, 0, .8))
    body.style.transform = progress < 1 ? `rotateX(${mix(52, 0, up)}deg) scale(${mix(.86, 1, up)})` : ''
    const keys = element.querySelectorAll('.key')
    const wave = span(progress, .15, 1) * (keys.length + 14)
    keys.forEach((key, i) => key.style.setProperty('--lit', span(wave - i, 0, 14).toFixed(2)))
  }, { start: 'top 96%', end: 'top 12%' })

  return (
    <section id="skills" aria-labelledby="skills-title">
      <Seam shape="peak" />
      <div className="skills">
        <Headline id="skills-title">What I work with</Headline>
        <p className="skills-note">Press a colored key to light up its group. White keys are my core tools.</p>
        <div className="deck" ref={deck}>
          <div className="deck-body" data-lit={lit || undefined}>
            {skills.map((group, i) => {
              const { color, ink } = BARS[i % BARS.length]
              const on = lit === group.category
              return (
                <div className={on ? 'key-group is-lit' : 'key-group'} key={group.category} style={{ '--key': color, '--on-key': ink }}>
                  <button className="key key-title" aria-pressed={on} onClick={() => setLit(on ? '' : group.category)}><span>{group.category}</span></button>
                  <ul>
                    {group.items.map(item => (
                      <li key={item} className={group.highlight.includes(item) ? 'key key-core' : 'key'}><span>{breakable(item)}</span></li>
                    ))}
                  </ul>
                </div>
              )
            })}
            {Array.from({ length: 9 }, (_, i) => <div className="key key-blank" key={i} aria-hidden="true" />)}
          </div>
        </div>
      </div>
    </section>
  )
}
