import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { homelab, labDelivery, labNodes, labRoutes } from '../data/homelab'
import { labGroup } from './scene/lab'
import Seat from './Seat'

const shelves = [
  ['SandeepCloud VM', ['vm', 'nextcloud', 'portfolio', 'shiftsentry', 'rag', 'watchtower', 'kuma']],
  ['On the laptop', ['windows', 'wazuh', 'beszel', 'portainer', 'calendar', 'rest', 'jellyfin']],
  ['Outside', ['cloudflare', 'tailscale', 'r2', 'cloudtrail', 'discord']],
]
const routeColors = { web: '#ffc51e', private: '#4cc4ff', security: '#ff4f36', backups: '#a99bff' }

export default function Homelab({ scene }) {
  const [routeId, setRouteId] = useState('web')
  const [selected, setSelected] = useState('vm')
  const labels = useRef(null)
  const route = labRoutes.find(item => item.id === routeId)
  const node = labNodes[selected]
  const shown = [...new Set([...route.nodes, selected])]

  useEffect(() => {
    if (!scene) return
    scene.route(route.edges, routeColors[route.id])
    let here = false
    const apply = () => {
      scene.light(here ? [...new Set([...route.nodes, selected])].map(id => labGroup[id]) : null)
      scene.lift(here ? labGroup[selected] : 0)
    }
    // Labels follow their towers, and the spotlight applies only while the laptop is on stage
    const stop = scene.onFrame(presence => {
      const now = presence > .55
      if (now !== here) { here = now; apply() }
      const board = labels.current
      board.style.opacity = Math.max(0, presence * 5 - 4)
      board.inert = !now
      if (!now) return
      const box = board.getBoundingClientRect()
      const placed = []
      const spots = [...board.children].map(label => ({ label, at: scene.locate(label.dataset.node) }))
      spots.sort((a, b) => a.at.y - b.at.y)
      for (const { label, at } of spots) {
        const width = label.offsetWidth + 6, height = label.offsetHeight + 4
        const x = Math.min(box.width - width / 2, Math.max(width / 2, at.x - box.left))
        let y = at.y - box.top
        // Labels never cover each other: move up until there is room
        for (let tries = 0; tries < 12; tries++) {
          const hit = placed.find(other => Math.abs(other.x - x) < (other.width + width) / 2 && Math.abs(other.y - y) < height)
          if (!hit) break
          y = hit.y - height
        }
        placed.push({ x, y, width })
        label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -135%)`
      }
    })
    return () => { stop(); scene.light(null); scene.lift(0) }
  }, [scene, route, selected])

  function pickRoute(next) {
    setRouteId(next.id)
    setSelected(next.selected)
  }

  return (
    <section id="homelab" className="chapter homelab" data-chapter aria-labelledby="homelab-title">
      <div className="homelab-head">
        <h2 id="homelab-title">{homelab.heading} <br />{homelab.headingAccent}</h2>
        <p>{homelab.intro}</p>
      </div>
      <div className="homelab-grid">
        <div className="homelab-stage">
          <div className="route-picker" role="group" aria-label="Homelab routes">
            {labRoutes.map(item => (
              <button key={item.id} aria-pressed={item.id === routeId} style={{ '--route': routeColors[item.id] }}
                onClick={() => pickRoute(item)}>{item.label}</button>
            ))}
          </div>
          <Seat figure="lab" scene={scene} scale={1.16} />
          <div className="lab-labels" ref={labels} style={{ '--route': routeColors[routeId] }}>
            {scene && shown.map(id => (
              <button key={id} data-node={id} aria-pressed={id === selected} onClick={() => setSelected(id)}>{labNodes[id].name}</button>
            ))}
          </div>
          <p className="route-note"><strong>{route.summary}</strong> {route.note}</p>
        </div>
        <article className="service" aria-live="polite">
          <p className="service-place">{node.location}</p>
          <h3>{node.name}</h3>
          <p>{node.description}</p>
          <p>{node.decision}</p>
          <ul>{node.facts.map(fact => <li key={fact}>{fact}</li>)}</ul>
          {node.links.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label} <ArrowUpRight size={16} /></a>
          ))}
        </article>
      </div>
      <div className="shelves">
        {shelves.map(([title, ids]) => (
          <div key={title}>
            <h3>{title}</h3>
            <div>
              {ids.map(id => (
                <button key={id} aria-pressed={id === selected} onClick={() => setSelected(id)}>{labNodes[id].name}</button>
              ))}
            </div>
          </div>
        ))}
        <div>
          <h3>{labDelivery.title}</h3>
          <p>{labDelivery.steps.join(', then ')}. {labDelivery.description}</p>
        </div>
      </div>
      <p className="homelab-foot">{homelab.boundary} {homelab.caveat} {homelab.date}.</p>
    </section>
  )
}
