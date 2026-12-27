export function Signal() {
  return (
    <svg className="dial" viewBox="0 0 600 600" fill="none" stroke="currentColor">
      <g opacity=".32">
        <circle cx="300" cy="300" r="280" strokeDasharray="1 6" />
        <circle cx="300" cy="300" r="241" />
        <circle cx="300" cy="300" r="213" strokeDasharray="3 6" />
        <path d="M0 300h600M300 0v600" strokeDasharray="2 6" />
      </g>
      <circle cx="300" cy="300" r="257" pathLength="180" strokeWidth="8" strokeDasharray=".1 .9" opacity=".52" />
      <circle cx="300" cy="300" r="257" pathLength="36" strokeWidth="16" strokeDasharray=".03 .97" />
      <path d="M59 300a241 241 0 0 1 100-195M491 153a241 241 0 0 1 50 147" strokeWidth="2"/>
      <g fill="currentColor" stroke="none">
        <circle cx="59" cy="300" r="4" /><circle cx="491" cy="153" r="4" />
        <circle cx="102" cy="102" r="3" /><circle cx="541" cy="300" r="4" />
      </g>
    </svg>
  )
}

export function Waves() {
  return (
    <svg className="waves" viewBox="0 0 1200 400" preserveAspectRatio="none" fill="none" stroke="currentColor">
      {Array.from({length: 38}, (_, i) => (
        <path key={i} strokeWidth=".7"
          d={`M0 ${340-i*2} C310 ${350-i*6} 300 ${70+i*7} 540 ${172+i*4} S850 ${420-i*7} 1000 ${180-i*2} S1210 ${90+i*5} 1300 200`} />
      ))}
    </svg>
  )
}
