import { memo } from 'react'

// Constant coordinates keep the sky still through React updates.
const stars = Array.from({ length: 116 }, (_, i) => ({
  left: (i * 79.51 % 100) + '%', top: (i * i * 7.418 % 91) + '%',
  opacity: .2 + (i * 53 % 70) / 100, animationDelay: -(i % 13) + 's',
}))

export const NightSky = memo(function NightSky() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="panorama" />
      <div className="stars">{stars.map((style, i) => <i key={i} style={style} />)}</div>
      <div className="meteor" />
    </div>
  )
})

export function Orbit({ front = false }) {
  return (
    <svg className={front ? 'orbit near' : 'orbit far'} viewBox="0 0 700 700" fill="none" aria-hidden="true">
      <g transform="rotate(-23 350 360)">
        <path d={front ? 'M 19 360 A331 118 0 0 0 681 360' : 'M 19 360 A331 118 0 0 1 681 360'}
          stroke="currentColor" strokeWidth="1.15" />
        {front && <g className="comet">
          <circle r="4.5" fill="#f4eeff" />
          <path d="M-16 0Q0 -1 0 -16Q1 0 16 0Q0 1 0 16Q-1 0 -16 0" fill="white" />
        </g>}
      </g>
      {!front && <>
        <circle cx="350" cy="350" r="301" stroke="currentColor" strokeOpacity=".5" />
        <circle cx="350" cy="350" r="316" stroke="currentColor" strokeDasharray="1 9" strokeWidth="2" />
        <circle cx="137" cy="137" r="4" fill="#ede2ff" />
        <circle cx="612" cy="202" r="3" fill="#fcdcc7" />
      </>}
    </svg>
  )
}
