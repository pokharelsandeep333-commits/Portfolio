import { useEffect, useState } from 'react'

const places = [
  { city: 'Kathmandu', zone: 'Asia/Kathmandu', note: 'Where I’m from', color: '#f5402c' },
  { city: 'Madison, South Dakota', zone: 'America/Chicago', note: 'Where I live now', color: '#14c9ea' },
]
const formats = places.map(({ zone }) => new Intl.DateTimeFormat('en-US', {
  timeZone: zone, hour: 'numeric', minute: '2-digit', hourCycle: 'h12',
}))
const dots = Array.from({ length: 60 }, (_, i) => {
  const angle = (i + 1) * Math.PI / 30
  return [150 + Math.sin(angle) * 124, 150 - Math.cos(angle) * 124]
})
const hours = Array.from({ length: 12 }, (_, i) => [150 + Math.sin(i * Math.PI / 6) * 140, 150 - Math.cos(i * Math.PI / 6) * 140])

// Studio clocks count seconds with a ring of 60 lamps.
export default function StudioClocks() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  const second = now.getSeconds()

  return (
    <div className="clocks">
      {places.map(({ city, note, color }, index) => {
        const parts = Object.fromEntries(formats[index].formatToParts(now).map(({ type, value }) => [type, value]))
        return (
          <figure key={city} style={{ '--lamp': color }}>
            <svg viewBox="0 0 300 300" role="img" aria-label={`${city}: ${parts.hour}:${parts.minute} ${parts.dayPeriod}`}>
              <circle cx="150" cy="150" r="150" fill="#0c0c12" />
              {hours.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="3.4" fill="var(--lamp)" />)}
              {dots.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="4" className={i < second || second === 0 ? 'is-lit' : ''} />)}
              <text x="150" y="166" textAnchor="middle" className="clock-time">{parts.hour}:{parts.minute}</text>
              <text x="150" y="200" textAnchor="middle" className="clock-half">{parts.dayPeriod}</text>
            </svg>
            <figcaption><strong>{city}</strong>{note}</figcaption>
          </figure>
        )
      })}
    </div>
  )
}
