// Where each homelab service stands on the 3D laptop. Units are fractions of
// the figure. `at` is the middle of the footprint, `h` the height above it.
const DECK = -.2
const tower = (x, z, h, color, w = .036) => ({ kind: 'tower', at: [x, DECK, z], h, w, color })
const pod = (x, y, z, color, r = .045) => ({ kind: 'pod', at: [x, y, z], h: r, w: r, color })

export const LAB_DECK = DECK
export const labModel = {
  // SandeepCloud VM, left half of the keyboard
  vm: tower(-.19, .15, .05, 'white', .06),
  nextcloud: tower(-.27, -.1, .22, 'sky'),
  portfolio: tower(-.17, -.1, .13, 'cobalt'),
  shiftsentry: tower(-.07, -.1, .18, 'sun'),
  rag: tower(-.27, .02, .12, 'pink'),
  watchtower: tower(-.17, .02, .19, 'coral'),
  kuma: tower(-.07, .02, .1, 'lilac'),
  // WSL, right half
  wazuh: tower(.08, -.1, .24, 'coral'),
  beszel: tower(.18, -.1, .14, 'sky'),
  portainer: tower(.28, -.1, .17, 'cobalt'),
  calendar: tower(.08, .02, .1, 'pink'),
  rest: tower(.18, .02, .15, 'sun'),
  // Straight on Windows
  jellyfin: tower(.24, .15, .09, 'lilac', .05),
  windows: { kind: 'lid', at: [0, .27, -.2], h: 0, w: 0, color: 'night' },
  // Outside the laptop
  cloudflare: pod(-.46, .27, .02, 'sun', .058),
  tailscale: pod(-.47, -.02, .1, 'white', .046),
  discord: pod(.46, .33, .02, 'lilac', .05),
  cloudtrail: pod(.47, .11, .06, 'sun', .044),
  r2: pod(.47, -.12, .12, 'sky', .052),
}

// Group numbers let the shader light and lift one service at a time.
export const labGroup = Object.fromEntries(Object.keys(labModel).map((id, i) => [id, i + 1]))
export const SKILL_GROUP = 24
export const GROUPS = 32

// The spot a label or a data packet attaches to.
export function labAnchor(id) {
  const { at: [x, y, z], h, kind } = labModel[id]
  return [x, y + h + (kind === 'pod' ? 0 : .012), z]
}
