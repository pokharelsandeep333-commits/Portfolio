import { useEffect, useState } from 'react'
import { skills } from '../data/skills'
import { SKILL_GROUP } from './scene/lab'
import Seat from './Seat'

const total = skills.reduce((sum, group) => sum + group.items.length, 0)

export default function Skills({ scene }) {
  const [picked, setPicked] = useState(null)

  useEffect(() => {
    if (!scene || picked === null) return
    const group = SKILL_GROUP + picked
    scene.light([group])
    scene.lift(group, .05)
    return () => { scene.light(null); scene.lift(0) }
  }, [scene, picked])

  return (
    <section id="skills" className="chapter skills" data-chapter aria-labelledby="skills-title">
      <div className="skills-head">
        <h2 id="skills-title">{total} tools, stacked by what they do</h2>
        <p>Each slab is one tool. Each tower is one group.</p>
      </div>
      <Seat figure="towers" scene={scene} scale={.84} className="skills-seat" />
      <div className="skill-groups" onMouseLeave={() => setPicked(null)}>
        {skills.map((group, i) => (
          <div key={group.category} className={picked === i ? 'is-picked' : ''} onMouseEnter={() => setPicked(i)}>
            <h3><button aria-pressed={picked === i} onClick={() => setPicked(picked === i ? null : i)}
              style={{ '--tower': `var(--tower-${i})` }}>{group.category}</button></h3>
            <p>{group.items.join(', ')}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
