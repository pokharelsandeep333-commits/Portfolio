// What each project looks like on a monitor: one flat scene per project, drawn
// from its own facts. They only move while they are on the program monitor.
const ink = '#0c0c12'
const [white, yellow, cyan, green, magenta, red, blue] = ['#ffffff', '#ffdb1f', '#14c9ea', '#12b76a', '#ef4fb6', '#f5402c', '#2438ff']

function File({ x, y, color, className, style }) {
  return (
    <g transform={`translate(${x} ${y})`}><g className={className} style={style}>
      <path d="M0 0H22L32 10V42H0Z" fill={color} stroke={ink} strokeWidth="4" strokeLinejoin="round" />
      <path d="M22 0V10H32M8 22H24M8 31H18" fill="none" stroke={ink} strokeWidth="4" />
    </g></g>
  )
}

function Cloud() {
  return <>
    <rect width="640" height="360" fill={cyan} />
    <path d="M196 190H262M378 190H470" stroke={ink} strokeWidth="6" strokeDasharray="2 14" strokeLinecap="round" />
    <rect x="28" y="108" width="176" height="118" rx="12" fill={ink} />
    <rect x="38" y="118" width="156" height="98" rx="4" fill={white} />
    <path d="M12 226H220L232 246H0Z" fill={ink} />
    {[yellow, magenta, blue, green, red, cyan].map((color, i) => (
      <rect key={color} x={50 + i % 3 * 46} y={130 + Math.floor(i / 3) * 40} width="38" height="30" rx="3" fill={color} />
    ))}
    <rect x="262" y="52" width="116" height="256" rx="14" fill={ink} />
    {[0, 1, 2, 3].map(i => (
      <g key={i}>
        <rect x="274" y={66 + i * 58} width="92" height="46" rx="6" fill="#292935" />
        <circle cx="290" cy={89 + i * 58} r="6" fill={i % 2 ? yellow : green} className="led" style={{ animationDelay: i * -.4 + 's' }} />
        <path d={`M308 ${89 + i * 58}H352`} stroke="#5a5a6c" strokeWidth="6" strokeLinecap="round" />
      </g>
    ))}
    <rect x="486" y="70" width="118" height="220" rx="22" fill={ink} />
    <rect x="496" y="82" width="98" height="196" rx="12" fill={white} />
    {[yellow, magenta, blue, green, red, cyan].map((color, i) => (
      <rect key={color} x={506 + i % 2 * 42} y={98 + Math.floor(i / 2) * 44} width="36" height="34" rx="3" fill={color} />
    ))}
    <File x={214} y={168} color={white} className="hop" />
    <File x={404} y={168} color={yellow} className="hop hop-late" />
  </>
}

function Soc() {
  const rows = [190, 150, 220, 120, 206, 168, 232, 140, 196, 158, 214, 130]
  return <>
    <rect width="640" height="360" fill="#16161f" />
    <g className="log">
      {[...rows, ...rows].map((width, i) => {
        const hot = i % 12 === 4 || i % 12 === 5
        return (
          <g key={i} transform={`translate(28 ${18 + i * 30})`}>
            <rect width="26" height="16" rx="3" fill={hot ? red : i % 5 === 1 ? yellow : '#4b4b5e'} />
            <rect x="38" width={width} height="16" rx="3" fill={hot ? red : '#33333f'} />
          </g>
        )
      })}
    </g>
    <rect x="318" width="322" height="360" fill={red} />
    <text x="479" y="226" textAnchor="middle" className="feed-figure" fontSize="196" fill={ink}>15</text>
    <text x="479" y="78" textAnchor="middle" className="feed-word" fill={ink}>Alert level</text>
    <text x="479" y="284" textAnchor="middle" className="feed-note" fill={ink}>SSH brute force,</text>
    <text x="479" y="310" textAnchor="middle" className="feed-note" fill={ink}>then a new user</text>
  </>
}

function Shifts() {
  const days = [[74, 0], [46, 60], [92, 0], [0, 84], [58, 48], [112, 0], [0, 40]]
  return <>
    <rect width="640" height="360" fill={yellow} />
    {days.map(([first, second], i) => (
      <g key={i} transform={`translate(${50 + i * 79} 222)`}>
        <rect width="62" height="6" fill={ink} />
        <g className="rise" style={{ animationDelay: i * .07 + 's' }}>
          {first > 0 && <rect y={-first - 4} width="62" height={first} rx="5" fill={ink} />}
          {second > 0 && <rect y={-first - second - 8} width="62" height={second} rx="5" fill={blue} />}
        </g>
        <text x="31" y="30" textAnchor="middle" className="feed-note" fill={ink}>{'MTWTFSS'[i]}</text>
      </g>
    ))}
    <rect x="50" y="280" width="536" height="34" rx="6" fill="#d9b800" />
    <rect x="50" y="280" width="442" height="34" rx="6" fill={ink} className="fill" />
    {[80, 90, 100].map(mark => {
      const x = 50 + 536 * mark / 100
      return <g key={mark}><path d={`M${x} 272V322`} stroke={red} strokeWidth="5" />
        <text x={x} y="345" textAnchor="middle" className="feed-note" fill={ink}>{mark}%</text></g>
    })}
  </>
}

function Rag() {
  const found = [1, 5, 8]
  return <>
    <rect width="640" height="360" fill={magenta} />
    {Array.from({ length: 10 }, (_, i) => {
      const hit = found.includes(i)
      return (
        <g key={i} transform={`translate(${44 + i % 5 * 114} ${132 + Math.floor(i / 5) * 108})`}>
          <g className={hit ? 'match' : undefined} style={{ animationDelay: found.indexOf(i) * .18 + 's' }}>
            <rect width="96" height="90" rx="6" fill={hit ? yellow : white} />
            {[0, 1, 2, 3].map(line => (
              <rect key={line} x="12" y={16 + line * 17} width={[72, 58, 68, 40][(line + i) % 4]} height="7" rx="3" fill={hit && line === 1 ? red : ink} opacity={hit ? 1 : .8} />
            ))}
          </g>
        </g>
      )
    })}
    <rect x="44" y="34" width="552" height="66" rx="33" fill={ink} />
    <circle cx="80" cy="64" r="12" fill="none" stroke={white} strokeWidth="5" />
    <path d="M89 73L98 82" stroke={white} strokeWidth="5" strokeLinecap="round" />
    <rect x="116" y="60" width="270" height="14" rx="7" fill={white} className="typing" />
  </>
}

function Dns() {
  const lanes = [[74, true], [122, false], [180, false], [238, false], [286, true]]
  return <>
    <rect width="640" height="360" fill={green} />
    <rect x="266" width="108" height="360" fill={ink} />
    {[['443', 74], ['853', 286]].map(([port, y]) => (
      <g key={port}>
        <rect x="266" y={y - 30} width="108" height="60" fill={white} />
        <text x="320" y={y + 14} textAnchor="middle" className="feed-figure" fontSize="38" fill={ink}>{port}</text>
      </g>
    ))}
    {lanes.map(([y, open], lane) => [0, 1, 2].map(i => (
      <g key={lane + '-' + i} transform={`translate(${open ? 28 + i * 74 : 40 + i * 74} ${y - 14})`}>
        <rect width="54" height="28" rx="14" fill={open ? white : red} className={open ? 'pass' : 'stop'}
          style={{ animationDelay: (i * -.7 - lane * .3) + 's' }} />
      </g>
    )))}
    {[74, 286].map(y => [0, 1, 2].map(i => (
      <g key={y + '-' + i} transform={`translate(${402 + i * 74} ${y - 14})`}>
        <rect width="54" height="28" rx="14" fill={white} className="pass" style={{ animationDelay: i * -.7 + 's' }} />
      </g>
    )))}
    <path d="M296 156L344 204M344 156L296 204" stroke={red} strokeWidth="14" strokeLinecap="round" />
  </>
}

function Dqa() {
  return <>
    <rect width="640" height="360" fill={blue} />
    <rect x="96" y="30" width="448" height="268" rx="18" fill={ink} />
    <rect x="112" y="46" width="416" height="236" rx="6" fill={white} />
    <path d="M40 298H600L620 330H20Z" fill={ink} />
    <path d="M264 298H376L368 310H272Z" fill="#33333f" />
    {['Serial number', 'Battery', 'Storage', 'Audio'].map((name, i) => (
      <g key={name} transform={`translate(136 ${72 + i * 52})`}>
        <text y="23" className="feed-word" style={{ fontSize: 19 }} fill={ink}>{name}</text>
        <rect x="184" width="136" height="32" rx="5" fill="#dfe3ea" />
        <rect x="184" width="136" height="32" rx="5" fill={yellow} className="scan" style={{ animationDelay: i * .35 + 's' }} />
        <circle cx="348" cy="16" r="16" fill={green} className="check" style={{ animationDelay: i * .35 + .4 + 's' }} />
        <path d="M340 16L346 22L357 10" fill="none" stroke={white} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ))}
  </>
}

function Wiki() {
  const nodes = [[396, 96, 30], [520, 66, 22], [566, 172, 32], [462, 206, 38], [366, 262, 22], [548, 292, 24]]
  const links = [[0, 1], [0, 3], [1, 2], [2, 3], [3, 4], [3, 5], [2, 5]]
  return <>
    <rect width="640" height="360" fill={red} />
    {[[-9, 40], [5, 58], [-2, 76]].map(([turn, x], i) => (
      <g key={turn} transform={`translate(${x} ${70 + i * 12}) rotate(${turn} 80 100)`}>
        <rect width="156" height="204" rx="8" fill={[yellow, cyan, white][i]} stroke={ink} strokeWidth="5" />
        {i === 2 && [0, 1, 2, 3, 4, 5].map(line => <rect key={line} x="20" y={26 + line * 27} width={[116, 92, 108, 74, 114, 60][line]} height="10" rx="4" fill={ink} />)}
      </g>
    ))}
    <path d="M262 186H316M298 166L318 186L298 206" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    <path d={links.map(([a, b]) => `M${nodes[a][0]} ${nodes[a][1]}L${nodes[b][0]} ${nodes[b][1]}`).join('')} stroke={ink} strokeWidth="6" pathLength="1" className="draw" />
    {nodes.map(([x, y, r], i) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <circle r={r} fill={[white, yellow, white, ink, cyan, white][i]} stroke={ink} strokeWidth="6" className="pop" style={{ animationDelay: i * .12 + 's' }} />
      </g>
    ))}
  </>
}

function Portfolio() {
  return <>
    {['#e9ecef', yellow, cyan, green, magenta, red, blue].map((color, i) => (
      <rect key={color} x={i * 91.43} width="92" height="292" fill={color} className="slat" style={{ animationDelay: i * .06 + 's' }} />
    ))}
    <image href="/hero-portrait-sm.webp" x="196" y="22" width="250" height="300" />
    {['#1b2a6b', white, '#5a2aa8', ink, '#16161f', ink, '#24242f', ink].map((color, i) => (
      <rect key={i} x={i * 80} y="292" width="80.5" height="68" fill={color} />
    ))}
  </>
}

function Bars({ index }) {
  return [white, yellow, cyan, green, magenta, red, blue].map((color, i) => (
    <rect key={color} x={i * 91.43} width="92" height="360" fill={color} opacity={i === index % 7 ? 1 : .35} />
  ))
}

const feeds = {
  'SandeepCloud': Cloud,
  'Home SOC Lab (Wazuh SIEM)': Soc,
  'ShiftSentry': Shifts,
  'Private RAG Search Engine': Rag,
  'Private Encrypted DNS Server': Dns,
  'Device Quality Assurance (DQA) Automation Suite': Dqa,
  'Agentic LLM-Wiki Template': Wiki,
  'Personal Portfolio': Portfolio,
}

/** A project without a scene of its own shows color bars until it gets one. */
export default function Feed({ project, index = 0, live = false }) {
  const Scene = feeds[project.title] || Bars
  return (
    <svg className={live ? 'feed is-live' : 'feed'} viewBox="0 0 640 360" aria-hidden="true">
      <Scene index={index} />
    </svg>
  )
}
