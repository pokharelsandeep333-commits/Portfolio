import { Color } from 'three'
import { skills } from '../../data/skills'
import { isLand } from './land'
import { labGroup, labModel, LAB_DECK, SKILL_GROUP } from './lab'
import { palette } from './palette'

// Every figure is a set of solids inside a -0.5..0.5 cube. `voxelize` keeps the
// blocks on their surface, so any figure can be rebuilt from the same blocks.
// solid: { box: [x0, y0, z0, x1, y1, z1], in(x, y, z), color, group }

const solid = (box, color, inside = () => true, group = 0) => ({ box, color, in: inside, group })
const block = (cx, cy, cz, w, h, d, color, group) =>
  solid([cx - w / 2, cy - h / 2, cz - d / 2, cx + w / 2, cy + h / 2, cz + d / 2], color, undefined, group)
const ball = (cx, cy, cz, r, color, group) => solid([cx - r, cy - r, cz - r, cx + r, cy + r, cz + r], color,
  (x, y, z) => (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2 < r * r, group)
const disc = (cx, cy, cz, r, depth, color, inside = () => true, group) =>
  solid([cx - r, cy - r, cz - depth / 2, cx + r, cy + r, cz + depth / 2], color,
    (x, y, z) => (x - cx) ** 2 + (y - cy) ** 2 < r * r && inside(x, y, z), group)
const cup = (cx, cy, cz, r, width, color) => solid([cx - width / 2, cy - r, cz - r, cx + width / 2, cy + r, cz + r], color,
  (x, y, z) => (y - cy) ** 2 + (z - cz) ** 2 < r * r)
// Bar with a round section from a to b
function bar(a, b, r, color, group) {
  const d = b.map((v, i) => v - a[i])
  const length = d.reduce((sum, v) => sum + v * v, 0)
  const low = a.map((v, i) => Math.min(v, b[i]) - r)
  const high = a.map((v, i) => Math.max(v, b[i]) + r)
  return solid([...low, ...high], color, (x, y, z) => {
    const p = [x - a[0], y - a[1], z - a[2]]
    const t = Math.min(1, Math.max(0, (p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / length))
    return (p[0] - d[0] * t) ** 2 + (p[1] - d[1] * t) ** 2 + (p[2] - d[2] * t) ** 2 < r * r
  }, group)
}

const rad = Math.PI / 180
const geo = (lat, lon) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

function globe() {
  const R = .385
  // Centered so both homes are in view; the flight between them crosses the Arctic.
  const [lat, lon] = [46, -6]
  const front = geo(lat, lon)
  const up = geo(lat + 90, lon)
  const right = [-Math.sin(lon * rad), Math.cos(lon * rad), 0]
  const place = v => [dot(v, right), dot(v, up), dot(v, front)]
  const earth = (x, y, z) => {
    const v = [0, 1, 2].map(i => x * right[i] + y * up[i] + z * front[i])
    const length = Math.hypot(...v)
    return isLand(Math.asin(v[2] / length) / rad, Math.atan2(v[1], v[0]) / rad)
  }
  const kathmandu = geo(27.7, 85.3)
  const madison = geo(44, -97.1)
  const angle = Math.acos(dot(kathmandu, madison))
  const parts = [
    ball(0, 0, 0, R, 'sky'),
    solid([-.42, -.42, -.42, .42, .42, .42], 'white', (x, y, z) => {
      const d = Math.hypot(x, y, z)
      return d > R - .03 && d < R + .02 && earth(x, y, z)
    }),
  ]
  for (let i = 0; i <= 90; i++) {
    const t = i / 90
    const a = Math.sin((1 - t) * angle) / Math.sin(angle)
    const b = Math.sin(t * angle) / Math.sin(angle)
    const p = place(kathmandu.map((v, k) => v * a + madison[k] * b)).map(v => v * (R + .03 + .1 * Math.sin(t * Math.PI)))
    parts.push(ball(...p, .0125, 'coral'))
  }
  for (const [home, color] of [[kathmandu, 'sun'], [madison, 'pink']]) {
    const p = place(home)
    parts.push(bar(p.map(v => v * R), p.map(v => v * (R + .075)), .014, color), ball(...p.map(v => v * (R + .09)), .034, color))
  }
  return parts
}

function lab() {
  const parts = [
    block(0, LAB_DECK - .025, .02, .74, .05, .46, 'indigo'),
    block(0, LAB_DECK + .235, -.225, .74, .47, .03, 'indigo'),
    // The screen carries lines of output
    solid([-.345, LAB_DECK + .03, -.212, .345, LAB_DECK + .445, -.195], (x, y) => {
      const row = Math.floor((y + 1) / .036)
      const start = -.31 + (row * 7 % 3) * .035
      const end = start + .12 + (row * 53 % 29) / 60
      return row % 2 && x > start && x < end ? ['sky', 'pink', 'white', 'sun'][(row >> 1) % 4] : 'night'
    }),
    block(-.17, LAB_DECK + .006, .02, .34, .018, .38, 'ice', labGroup.vm),
    block(.18, LAB_DECK + .006, -.04, .33, .018, .25, 'lilac'),
  ]
  for (const [id, { kind, at: [x, y, z], h, w, color }] of Object.entries(labModel)) {
    const group = labGroup[id]
    if (kind === 'tower') parts.push(block(x, y + h / 2, z, w * 2, h, w * 2, color, group))
    if (kind !== 'pod') continue
    if (id === 'cloudflare') parts.push(ball(x - .028, y, z, .038, color, group), ball(x + .012, y + .016, z, .046, color, group), ball(x + .048, y - .006, z, .03, color, group))
    else if (id === 'r2') parts.push(solid([x - w, y - w, z - w, x + w, y + w, z + w], color,
      (a, b, c) => (a - x) ** 2 + (c - z) ** 2 < w * w && Math.abs(Math.abs(b - y) - w / 2) < w * .42, group))
    else if (id === 'tailscale') {
      for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) parts.push(ball(x + i * .034, y + j * .034, z, .0145, i && j < 1 && !(j === 0) ? 'lilac' : color, group))
    } else if (id === 'discord') parts.push(block(x, y, z, .1, .066, .035, color, group), block(x - .025, y - .042, z, .03, .03, .035, color, group))
    else parts.push(block(x, y, z, .07, .09, .024, color, group), block(x + .016, y - .014, z + .02, .07, .09, .02, 'white', group))
  }
  return parts
}

const cloud = () => [
  ball(-.22, .08, 0, .17, 'white'), ball(0, .19, 0, .22, 'white'), ball(.21, .1, 0, .18, 'white'),
  block(0, .02, 0, .52, .14, .26, 'white'),
  ...[0, 1, 2].flatMap(i => [
    block(0, -.13 - i * .105, 0, .56, .085, .34, i === 1 ? 'cobalt' : 'ink'),
    ...[0, 1, 2].map(k => block(-.22 + k * .055, -.13 - i * .105, .172, .026, .026, .02, ['sun', 'sky', 'pink'][(k + i) % 3])),
    block(.14, -.13 - i * .105, .172, .19, .02, .02, 'lilac'),
  ]),
  block(0, -.075, 0, .1, .06, .1, 'cobalt'),
]

function shield() {
  const width = y => y > .1 ? .36 : .36 * Math.sqrt(Math.max(0, 1 - ((.1 - y) / .54) ** 1.9))
  const plate = (inset, z0, z1, color) => solid([-.4, -.48, z0, .4, .46, z1], color, (x, y) => {
    const top = .4 - .07 * Math.abs(x) / .36 * (Math.abs(x) / .36)
    return y < top - inset && Math.abs(x) < width(y + inset * .6) - inset && y > -.46 + inset
  })
  const eye = (x, y) => Math.abs(y - .03) < .125 * (1 - (x / .255) ** 2)
  return [
    plate(0, -.08, .05, 'ink'), plate(.045, .04, .085, 'cobalt'),
    solid([-.26, -.12, .08, .26, .18, .12], 'white', eye),
    disc(0, .03, .12, .088, .05, 'sky'), disc(0, .03, .145, .046, .04, 'ink'), disc(.028, .06, .165, .017, .03, 'white'),
  ]
}

function clock() {
  // The rim is the weekly hour cap: it warms up at 80, 90 and 100 percent.
  const rim = (x, y) => {
    const turn = (Math.atan2(x, y) / (2 * Math.PI) + 1) % 1
    return turn < .8 ? 'cobalt' : turn < .9 ? 'pink' : 'coral'
  }
  const hand = (angle, length, width, z, color) => solid([-.4, -.4, z, .4, .4, z + .035], color, (x, y) => {
    const along = x * Math.sin(angle) + y * Math.cos(angle)
    const across = x * Math.cos(angle) - y * Math.sin(angle)
    return along > -.05 && along < length && Math.abs(across) < width
  })
  return [
    disc(0, 0, 0, .46, .14, rim, (x, y) => x * x + y * y > .355 ** 2),
    disc(0, 0, -.02, .36, .06, 'white'),
    ...[...Array(12)].map((_, i) => {
      const a = i * Math.PI / 6
      return block(Math.sin(a) * .29, Math.cos(a) * .29, .02, i % 3 ? .026 : .046, i % 3 ? .026 : .046, .035, i % 3 ? 'lilac' : 'ink')
    }),
    hand(-58 * rad, .19, .021, .03, 'ink'), hand(62 * rad, .27, .015, .06, 'ink'), disc(0, 0, .08, .036, .05, 'coral'),
  ]
}

const search = () => [
  // A page of notes under the glass
  solid([-.37, -.32, -.1, .23, .46, -.05], (x, y) => {
    const row = Math.floor((y + 1) / .04)
    return row % 2 && x > -.31 && x < -.02 + (row * 31 % 17) / 80 ? row % 6 === 1 ? 'coral' : 'lilac' : 'white'
  }),
  disc(.04, .04, .09, .3, .09, 'ink', (x, y) => (x - .04) ** 2 + (y - .04) ** 2 > .235 ** 2),
  bar([.25, -.17, .09], [.44, -.38, .09], .05, 'cobalt'),
  ...[[-.08, .12], [.07, .17], [.15, .03], [.02, -.04], [-.07, -.03]].map(([x, y], i) => ball(x, y, .09, .034, ['sun', 'cobalt', 'coral', 'sky', 'cobalt'][i])),
  bar([-.08, .12, .09], [.07, .17, .09], .011, 'ink'), bar([.07, .17, .09], [.15, .03, .09], .011, 'ink'),
  bar([.15, .03, .09], [.02, -.04, .09], .011, 'ink'), bar([.02, -.04, .09], [-.08, .12, .09], .011, 'ink'),
]

const lock = () => [
  solid([-.29, .02, -.07, .29, .48, .07], 'white', (x, y) => {
    if (y < .2) return Math.abs(Math.abs(x) - .19) < .056
    const r = Math.hypot(x, y - .2)
    return r > .134 && r < .246
  }),
  solid([-.35, -.46, -.15, .35, .06, .15], (x, y) => y > .01 || y < -.41 ? 'coral' : 'sun',
    (x, y) => Math.max(Math.abs(x) - .29, 0) ** 2 + Math.max(Math.abs(y + .2) - .2, 0) ** 2 < .0036),
  disc(0, -.15, .15, .072, .05, 'ink'),
  solid([-.045, -.32, .125, .045, -.15, .175], 'ink', (x, y) => Math.abs(x) < .022 + (-.15 - y) * .12),
]

const inspect = () => [
  block(0, .09, -.05, .84, .56, .05, 'ink'), block(0, .09, -.015, .76, .48, .03, 'cobalt'),
  bar([-.15, .08, .02], [-.04, -.03, .02], .034, 'sun'), bar([-.04, -.03, .02], [.18, .22, .02], .034, 'sun'),
  solid([-.47, -.31, -.08, .47, -.23, .36], (x, y, z) =>
    y > -.255 && Math.abs(x) < .38 && z > -.02 && z < .2 && Math.floor((x + 1) / .05) % 2 && Math.floor((z + 1) / .05) % 2 ? 'ink' : 'white'),
]

function notes() {
  const cards = [[0, .02, .06, 'coral', .2], [-.33, .27, -.06, 'white', .15], [.32, .3, 0, 'sun', .15], [.36, -.2, -.05, 'white', .15], [-.05, -.37, .02, 'cobalt', .15], [-.37, -.16, .04, 'pink', .15], [.02, .41, -.1, 'cobalt', .11]]
  const links = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [6, 2], [1, 5], [4, 3]]
  return [
    ...links.map(([a, b]) => bar(cards[a].slice(0, 3), cards[b].slice(0, 3), .013, 'ink')),
    ...cards.map(([x, y, z, color, s]) => block(x, y, z, s * 1.16, s * 1.3, .06, color)),
    ...cards.slice(0, 6).flatMap(([x, y, z, color, s]) => [.3, 0, -.3].map(k =>
      block(x - (k < 0 ? s * .15 : 0), y + k * s, z + .035, s * (k < 0 ? .5 : .8), .016, .02, color === 'white' || color === 'sun' ? 'ink' : 'white'))),
  ]
}

function monogram() {
  // Drawn with the page's own display face, then extruded
  const size = 160
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size })
  const context = canvas.getContext('2d', { willReadFrequently: true })
  context.font = '900 104px "Mona Sans Variable", sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('SP', size / 2, size / 2 + 6)
  const pixels = context.getImageData(0, 0, size, size).data
  const inside = (x, y) => pixels[(Math.floor((.5 - y) * size) * size + Math.floor((x + .5) * size)) * 4 + 3] > 120
  return [
    solid([-.49, -.4, -.1, .49, .4, .06], 'cobalt', inside),
    solid([-.49, -.4, .06, .49, .4, .1], x => x < 0 ? 'white' : 'coral', inside),
  ]
}

const headset = () => [
  solid([-.42, 0, -.07, .42, .46, .07], 'ink', (x, y) => Math.abs(Math.hypot(x, y * .98) - .37) < .042),
  solid([-.3, .28, -.085, .3, .42, .085], 'coral', (x, y) => Math.abs(Math.hypot(x, y * .98) - .335) < .032),
  cup(-.375, -.07, 0, .165, .1, 'cobalt'), cup(.375, -.07, 0, .165, .1, 'cobalt'),
  cup(-.31, -.07, 0, .135, .07, 'white'), cup(.31, -.07, 0, .135, .07, 'white'),
  cup(-.435, -.07, 0, .085, .04, 'sun'), cup(.435, -.07, 0, .085, .04, 'sun'),
  bar([-.38, -.18, .05], [-.27, -.36, .2], .018, 'ink'), bar([-.27, -.36, .2], [-.07, -.41, .27], .018, 'ink'),
  ball(-.05, -.41, .275, .05, 'coral'),
]

const camera = () => [
  block(.03, .06, -.06, .44, .32, .44, 'ink'), block(.03, .06, -.06, .46, .1, .3, 'cobalt'),
  solid([-.17, -.14, .14, .23, .26, .44], (x, y, z) => z > .4 ? 'sun' : z > .26 ? 'ink' : 'lilac',
    (x, y, z) => { const r = Math.hypot(x - .03, y - .06); return r < (z > .26 ? .185 : .15) && (z < .36 || r > .13) }),
  disc(.03, .06, .35, .13, .03, 'sky'), disc(-.015, .105, .375, .03, .02, 'white'),
  bar([-.08, .3, -.2], [.14, .3, .08], .022, 'ink'), bar([-.08, .3, -.2], [-.08, .2, -.2], .022, 'ink'), bar([.14, .3, .08], [.14, .2, .08], .022, 'ink'),
  block(-.27, .16, -.02, .16, .12, .2, 'white'), ball(.18, .27, .1, .034, 'coral'),
  block(.03, -.13, -.06, .2, .06, .2, 'lilac'),
  bar([.03, -.14, -.06], [.03, -.48, .22], .02, 'ink'), bar([.03, -.14, -.06], [-.25, -.48, -.2], .02, 'ink'), bar([.03, -.14, -.06], [.31, -.48, -.2], .02, 'ink'),
]

// One slab per skill, one tower per group. The block size divides the slab
// spacing evenly, so every slab keeps its gap.
const SLAB = .06
const towers = () => {
  const colors = ['coral', 'sun', 'sky', 'cobalt', 'pink', 'lilac', 'white']
  return [
    block(0, -.44, 0, 1, .04, .2, 'ink'),
    ...skills.flatMap((group, i) => group.items.map((_, k) =>
      solid([-.474 + i * .14, SLAB * k - .4, -.065, -.366 + i * .14, SLAB * (k + .62) - .4, .065], colors[i], undefined, SKILL_GROUP + i))),
  ]
}

export const FACE = { width: 1166, height: 1400 }
export const figures = {
  face: { face: true },
  globe: { parts: globe },
  lab: { parts: lab, tilt: [.5, -.42] },
  cloud: { parts: cloud, tilt: [.12, -.5] },
  shield: { parts: shield, tilt: [.05, -.42] },
  clock: { parts: clock, tilt: [.08, .4] },
  search: { parts: search, tilt: [.05, -.38] },
  lock: { parts: lock, tilt: [.12, .5] },
  inspect: { parts: inspect, tilt: [.3, -.42] },
  notes: { parts: notes, tilt: [.05, .4] },
  monogram: { parts: monogram, tilt: [.1, -.5] },
  headset: { parts: headset, tilt: [.12, .5] },
  camera: { parts: camera, tilt: [.12, -.65] },
  towers: { parts: towers, pitch: count => SLAB / (count > 6000 ? 3 : 2), tilt: [.22, -.34] },
}

const linear = Object.fromEntries(Object.entries(palette).map(([name, hex]) => [name, new Color(hex).toArray()]))

function fill(parts, pitch) {
  const side = Math.ceil(1.24 / pitch)
  const half = side * pitch / 2
  const grid = new Uint16Array(side ** 3)
  const cell = v => Math.min(side - 1, Math.max(0, Math.round((v + half) / pitch - .5)))
  const middle = i => (i + .5) * pitch - half
  parts.forEach((part, index) => {
    const [x0, y0, z0, x1, y1, z1] = part.box
    // Thin parts still get one layer of blocks
    const range = (a, b) => {
      const from = Math.ceil((a + half) / pitch - .5)
      const to = Math.floor((b + half) / pitch - .5)
      return from > to ? [cell((a + b) / 2), cell((a + b) / 2)] : [Math.max(0, from), Math.min(side - 1, to)]
    }
    const [i0, i1] = range(x0, x1), [j0, j1] = range(y0, y1), [k0, k1] = range(z0, z1)
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      if (part.in(middle(i), middle(j), middle(k))) grid[(k * side + j) * side + i] = index + 1
    }
  })
  const shell = []
  for (let k = 0; k < side; k++) for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) {
    const at = (k * side + j) * side + i
    if (!grid[at]) continue
    const open = !i || !j || !k || i === side - 1 || j === side - 1 || k === side - 1
      || !grid[at - 1] || !grid[at + 1] || !grid[at - side] || !grid[at + side] || !grid[at - side * side] || !grid[at + side * side]
    if (open) shell.push(at)
  }
  return { shell, grid, side, middle, pitch }
}

function random(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

// Sorted loosely by height, so blocks mostly travel sideways between figures.
const settle = (list, next) => list
  .map(item => [item.p[1] + next() * .3, item])
  .sort((a, b) => a[0] - b[0])
  .map(([, item]) => item)

const pad = (list, count, spare, next) => {
  const missing = count - list.length
  // Spread the spare blocks evenly through the order
  const out = []
  let used = 0
  list.forEach((item, i) => {
    out.push(item)
    while (used < Math.floor((i + 1) / list.length * missing)) { out.push(spare(next, used)); used++ }
  })
  while (out.length < count) out.push(spare(next, used++))
  return out
}

// Returns blocks as { p: position, s: size, c: linear color, g: group }
export function buildFigure(name, count) {
  const next = random(name.length * 977 + name.charCodeAt(0))
  const { parts, face, pitch: fixed } = figures[name]
  if (face) return null
  const solids = parts()
  let pitch = fixed?.(count) ?? Math.sqrt(3.2 / count)
  let result = fill(solids, pitch)
  for (let tries = 0; tries < 7 && !fixed; tries++) {
    const ratio = result.shell.length / count
    if (ratio <= .97 && ratio > .8) break
    pitch *= Math.max(.7, Math.min(1.5, Math.sqrt(ratio / .9)))
    result = fill(solids, pitch)
  }
  const { grid, side, middle } = result
  const blocks = result.shell.slice(0, count).map(at => {
    const p = [middle(at % side), middle(Math.floor(at / side) % side), middle(Math.floor(at / side / side))]
    const part = solids[grid[at] - 1]
    const color = linear[typeof part.color === 'function' ? part.color(...p) : part.color]
    const light = .9 + next() * .16
    return { p, s: pitch * .965, c: color.map(v => v * light), g: part.group ?? 0 }
  })
  const spare = (roll, index) => {
    const drift = index < 26
    const a = roll() * Math.PI * 2
    const r = .44 + roll() * .12
    return {
      p: [Math.cos(a) * r, (roll() - .5) * 1.05, -Math.abs(Math.sin(a)) * r * .7],
      s: drift ? pitch * (.35 + roll() * .6) : 0,
      c: linear[['white', 'sun', 'coral', 'sky'][index % 4]], g: 0,
    }
  }
  return pad(settle(blocks, next), count, spare, next)
}

// The face is the photo cut into square tiles. Each tile keeps its place in the
// photo, so the assembled face is the untouched picture.
export function buildFace(count, image) {
  const next = random(41)
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true })
  const aspect = FACE.width / FACE.height
  const cut = rows => {
    const columns = Math.round(rows * aspect)
    canvas.width = columns
    canvas.height = rows
    context.clearRect(0, 0, columns, rows)
    context.imageSmoothingQuality = 'high'
    context.drawImage(image, 0, 0, columns, rows)
    const { data } = context.getImageData(0, 0, columns, rows)
    const tiles = []
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      const i = (y * columns + x) * 4
      if (data[i + 3] < 3) continue
      tiles.push({
        p: [((x + .5) / columns - .5) * aspect, .5 - (y + .5) / rows, 0], s: 1 / rows,
        c: new Color(`rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})`).toArray(), g: 0,
      })
    }
    return tiles
  }
  let rows = Math.floor(Math.sqrt(count / aspect / .56))
  let tiles = cut(rows)
  while (tiles.length > count) tiles = cut(--rows)
  return pad(settle(tiles, next), count, () => ({ p: [0, -.3, -.2], s: 0, c: [0, 0, 0], g: 0 }), next)
}
