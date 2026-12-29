import { useRef } from 'react'
import HomelabMap from '../components/HomelabMap'
import { homelab, labGroups, labNodes } from '../data/homelab'
import Seam from './Seam'
import { ease, easeOut, mix, span, useScrub } from './useScrub'

const environments = [
  { name: 'WSL and Docker', color: '#ef4fb6', nodes: labGroups.wsl },
  { name: 'Hyper-V virtual machine', color: '#ffdb1f', nodes: labGroups.apps },
  { name: 'Native Windows', color: '#ffffff', nodes: ['jellyfin'] },
]
const services = environments.flatMap(({ nodes, color }) => nodes.map(id => ({ id, color })))

function Slab({ className, label, style }) {
  return (
    <div className={'slab ' + className} style={style}>
      <i className="slab-top" /><i className="slab-front">{label}</i><i className="slab-side" />
    </div>
  )
}

/** One laptop opens and every service it runs lands on top of it. */
function Tower({ headingId }) {
  const scene = useRef(null)
  useScrub(scene, (progress, element) => {
    const lid = element.querySelector('.laptop-lid')
    lid.style.transform = `translateZ(15px) rotateX(${mix(0, 104, ease(span(progress, .02, .26)))}deg)`
    const drop = element.clientWidth < 760 ? 190 : 420
    const slabs = element.querySelectorAll('.service-slab')
    slabs.forEach((slab, i) => {
      const from = .16 + i / slabs.length * .62
      const landed = easeOut(span(progress, from, from + .16))
      slab.style.transform = `translateZ(${18 + i * 29 + (1 - landed) * drop}px)`
      // Hiding keeps the box three-dimensional. Fading it would flatten it.
      slab.style.visibility = progress > from ? 'visible' : 'hidden'
    })
    const view = element.querySelector('.tower-view')
    view.style.setProperty('--turn', mix(-52, -34, progress) + 'deg')
  }, { start: 'top 60%', end: 'bottom bottom', smooth: .5 })

  return (
    <div className="tower-scene" ref={scene}>
      <header className="tower-hold">
        <div className="tower-copy">
          <h2 id={headingId}>{homelab.heading} <span>{homelab.headingAccent}</span></h2>
          <p>{homelab.intro}</p>
          <ul>
            {environments.map(({ name, color, nodes }) => (
              <li key={name} style={{ '--slab': color }}>{name} <b>{nodes.length}</b></li>
            ))}
          </ul>
        </div>
        <div className="tower" aria-hidden="true">
          <div className="tower-view">
            <Slab className="laptop-base" />
            <div className="laptop-lid"><i /></div>
            {services.map(({ id, color }) => (
              <Slab key={id} className="service-slab" label={labNodes[id].name} style={{ '--slab': color }} />
            ))}
          </div>
        </div>
      </header>
    </div>
  )
}

export default function Homelab() {
  return <div className="homelab-field"><Seam shape="valley" /><HomelabMap Intro={Tower} /></div>
}
