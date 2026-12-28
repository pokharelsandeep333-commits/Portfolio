import {
  AmbientLight, Color, DirectionalLight, InstancedMesh, BoxGeometry, Matrix4, Mesh, MeshStandardMaterial, NoToneMapping,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, Scene, ShadowMaterial, SRGBColorSpace,
  TextureLoader, Vector3, WebGLRenderer, Euler,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createBlocks } from './blocks'
import { FACE, buildFace, buildFigure, figures } from './shapes'
import { GROUPS, labAnchor, labGroup } from './lab'

const FOV = 26
const PACKETS = 7
// Chapters whose heading spans the page, with the ground color behind it
const HUSHED = { lab: ['#1d1945', .86], towers: ['#b0a3fb', .8] }
const names = Object.keys(figures)
const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v))
const ease = t => t * t * (3 - 2 * t)
// Frame-rate independent smoothing
const toward = (now, goal, speed, dt) => now + (goal - now) * (1 - Math.exp(-speed * dt))
const load = url => new TextureLoader().loadAsync(url)

/**
 * One canvas behind the page's text and in front of its colored grounds.
 *
 * The DOM leads: every `[data-figure]` element is a seat. The scene reads where
 * those seats are on screen each frame, puts the matching figure there, and
 * scrubs the blocks from one seat to the next as its chapter scrolls in.
 */
export async function createScene(canvas, root, { motion = true } = {}) {
  const phone = window.matchMedia('(max-width: 767px)').matches
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = NoToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  let density = Math.min(window.devicePixelRatio, phone ? 2 : 1.75)

  const [photo, relief] = await Promise.all([load('/hero-portrait.webp'), load('/portrait-relief.webp')])
  photo.colorSpace = SRGBColorSpace
  photo.anisotropy = 4

  const count = phone ? 4096 : 8192
  const blocks = createBlocks(count, names.length)
  const { uniforms } = blocks
  uniforms.uPhoto.value = photo
  uniforms.uRelief.value = relief

  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const environment = pmrem.fromScene(room, .03)
  scene.environment = environment.texture
  room.dispose()
  pmrem.dispose()
  scene.add(blocks.mesh, new AmbientLight('#e6e4ff', .5))

  const sun = new DirectionalLight('#fff4e6', 1.9)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048)
  sun.shadow.radius = 5
  scene.add(sun, sun.target)

  // The page's colored ground catches the shadow
  const wall = new Mesh(new PlaneGeometry(1, 1), new ShadowMaterial({ color: '#0d0b2a', opacity: .2 }))
  wall.receiveShadow = true
  scene.add(wall)

  // Packets that travel along the selected homelab route
  const packets = new InstancedMesh(new BoxGeometry(1, 1, 1),
    new MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .7, transparent: true }), PACKETS * 6)
  packets.frustumCulled = false
  packets.count = 0
  scene.add(packets)

  const camera = new PerspectiveCamera(FOV, 1, 60, 9000)
  const built = new Set()
  function build(name) {
    if (built.has(name)) return
    built.add(name)
    if (name === 'face') {
      const tiles = buildFace(count, photo.image)
      const size = tiles.find(tile => tile.s).s
      const rows = Math.round(1 / size)
      uniforms.uTile.value.set(1 / Math.round(rows * FACE.width / FACE.height), 1 / rows)
      blocks.load(names.indexOf(name), tiles)
    } else blocks.load(names.indexOf(name), buildFigure(name, count))
  }

  let width = 0, height = 0
  let seats = []
  const listeners = new Set()
  const pointer = { x: 0, y: 0, seen: false, speed: 0 }
  const look = { x: 0, y: 0 }
  const spin = { x: 0, y: 0, vx: 0, vy: 0, held: false }
  const ripples = uniforms.uRipple.value
  const goal = { light: new Float32Array(GROUPS).fill(1), lift: new Float32Array(GROUPS) }
  let route = []
  let position = null        // where the page is, in chapters
  let warp = null            // a jump across several chapters
  let blinkAt = 2.5, clock = 0, last = 0, frame = 0, dirty = true, alive = true
  let slide = null           // eases figures when the chat drawer resizes the page
  let slow = 0

  function collect() {
    seats = [...root.querySelectorAll('[data-figure]')].map(element => ({
      element, figure: element.dataset.figure, layer: names.indexOf(element.dataset.figure),
      chapter: element.closest('[data-chapter]') ?? element, scale: Number(element.dataset.scale) || 1,
    }))
  }

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    if (!width || !height) return
    renderer.setPixelRatio(density)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.position.z = height / 2 / Math.tan(FOV * Math.PI / 360)
    camera.updateProjectionMatrix()
    wall.scale.set(width * 1.6, height * 1.6, 1)
    dirty = true
  }

  const quaternion = new Quaternion(), euler = new Euler(), sway = new Quaternion()
  function seatOf(seat, vector, turn) {
    const box = seat.element.getBoundingClientRect()
    const face = seat.figure === 'face'
    // The portrait fills the seat's height; other figures fit inside it
    const size = (face ? Math.min(box.height, box.width * FACE.height / FACE.width) : Math.min(box.width, box.height)) * seat.scale
    const x = box.left + box.width / 2 - width / 2 + (slide ? slide.dx * slide.left : 0)
    const y = height / 2 - (face ? box.bottom - size / 2 : box.top + box.height / 2)
    vector.set(x, y, 0, size)
    const [tiltX, tiltY] = figures[seat.figure].tilt ?? [0, 0]
    const reach = face ? .13 : .3
    euler.set(tiltX - look.y * reach * .7 + spin.x, tiltY + look.x * reach + spin.y, 0, 'XYZ')
    if (motion && !face) {
      euler.y += Math.sin(clock * .45) * .1
      euler.x += Math.sin(clock * .6 + 1) * .035
      vector.y += Math.sin(clock * .9) * size * .012
    }
    turn.setFromEuler(euler)
    return box
  }

  function progress() {
    // Chapters count in as their top edge climbs the screen
    let sum = 0
    for (let i = 1; i < seats.length; i++) {
      const top = seats[i].chapter.getBoundingClientRect().top
      sum += clamp((height * .95 - top) / (height * .66))
    }
    return sum
  }

  const matrix = new Matrix4(), point = new Vector3(), next = new Vector3(), tone = new Color()
  function labPoint(id, target) {
    const seat = seats.find(item => item.figure === 'lab')
    if (!seat) return null
    const vector = { set(x, y, z, w) { Object.assign(this, { x, y, z, w }) } }
    seatOf(seat, vector, quaternion)
    const [x, y, z] = labAnchor(id)
    return target.set(x, y + uniforms.uLift.value[labGroup[id]], z).applyQuaternion(quaternion).multiplyScalar(vector.w)
      .add(point.set(vector.x, vector.y, 0))
  }

  function sendPackets(presence) {
    packets.count = 0
    if (presence < .02) return
    const seat = seats.find(item => item.figure === 'lab')
    const size = Math.min(seat.element.clientWidth, seat.element.clientHeight) * seat.scale
    const from = new Vector3(), to = new Vector3()
    route.slice(0, 6).forEach(([a, b], edge) => {
      if (!labPoint(a, from) || !labPoint(b, to)) return
      for (let i = 0; i < PACKETS; i++) {
        const t = (i / PACKETS + clock * .22 + edge * .13) % 1
        next.lerpVectors(from, to, t)
        next.y += Math.sin(t * Math.PI) * size * .1
        matrix.makeRotationFromQuaternion(sway.setFromEuler(euler.set(t * 5, t * 7, 0)))
        matrix.scale(point.setScalar(size * .017 * presence * Math.min(1, 6 * t, 6 * (1 - t))))
        matrix.setPosition(next)
        packets.setMatrixAt(packets.count++, matrix)
      }
    })
    packets.instanceMatrix.needsUpdate = true
  }

  function draw(now) {
    frame = 0
    if (!alive) return
    const dt = Math.min(.05, (now - last) / 1000 || .016)
    const elapsed = now - last
    last = now
    if (motion) clock += dt
    if (!width) resize()

    const target = progress()
    if (position === null) position = target
    if (!motion) { position = Math.round(target); warp = null }
    else if (warp) {
      warp.t += dt / 1.15
      warp.to = clamp(Math.round(target), 0, seats.length - 1)
      if (warp.t >= 1) { position = target; warp = null }
    } else if (Math.abs(target - position) > 1.7) warp = { from: Math.round(position), to: Math.round(target), t: 0 }
    else position = toward(position, target, 11, dt)

    let from = Math.min(seats.length - 1, Math.floor(position)), to = Math.min(seats.length - 1, from + 1), mix = position - from
    if (warp) ({ from, to } = warp), mix = ease(warp.t)
    if (mix < .0005) to = from
    const a = seats[from], b = seats[to]
    build(a.figure)
    build(b.figure)

    // Pointer: head, eyes, figure tilt and the push through the blocks
    const live = motion && pointer.seen
    look.x = toward(look.x, live ? pointer.x / width * 2 : 0, 5, dt)
    look.y = toward(look.y, live ? pointer.y / height * 2 : 0, 5, dt)
    if (!spin.held) {
      spin.y += spin.vy * dt; spin.x += spin.vx * dt
      spin.vy = toward(spin.vy, 0, 2.2, dt); spin.vx = toward(spin.vx, 0, 2.2, dt)
      const settle = Math.abs(spin.vy) < .25 ? 1.3 : 0
      // Unwind to the nearest full turn, so a hard spin doesn't replay backwards
      spin.y = toward(spin.y, Math.round(spin.y / (2 * Math.PI)) * 2 * Math.PI, settle, dt)
      spin.x = toward(spin.x, 0, settle, dt)
    }
    pointer.speed = toward(pointer.speed, 0, 3.2, dt)

    if (slide) { slide.left = Math.max(0, slide.left - dt / slide.seconds); if (!slide.left) slide = null }
    const seatA = uniforms.uSeatA.value, seatB = uniforms.uSeatB.value
    seatOf(a, seatA, uniforms.uTurnA.value)
    seatOf(b, seatB, uniforms.uTurnB.value)
    uniforms.uFrom.value = a.layer
    uniforms.uTo.value = b.layer
    uniforms.uMix.value = to === from ? 0 : mix
    uniforms.uFace.value.set(+(a.figure === 'face'), +(b.figure === 'face'))

    const [ground, hush] = HUSHED[b.figure] ?? ['#000000', 0]
    tone.set(ground)
    uniforms.uHush.value.set(tone.r, tone.g, tone.b, hush)

    const near = mix > .5 ? seatB : seatA
    const faceSeat = a.figure === 'face' ? seatA : b.figure === 'face' ? seatB : null
    if (faceSeat) {
      // Aim from his eyes, not from the middle of the screen
      const dx = live ? clamp((pointer.x - (faceSeat.x - faceSeat.w * .15)) / (width * .42), -1, 1) : 0
      const dy = live ? clamp((pointer.y - (faceSeat.y + faceSeat.w * .13)) / (height * .5), -1, 1) : 0
      const head = uniforms.uHead.value, gaze = uniforms.uGaze.value
      head.set(toward(head.x, dx * .3, 4, dt), toward(head.y, dy * .13, 4, dt))
      gaze.set(toward(gaze.x, dx * 13, 14, dt), toward(gaze.y, dy * 5, 14, dt))
      if (motion && clock > blinkAt) blinkAt = clock + 2.6 + (Math.sin(clock * 91) + 1) * 2.2
      const shut = blinkAt - clock
      uniforms.uBlink.value = motion && shut < .17 ? Math.sin(clamp(shut / .17) * Math.PI) : 0
    }
    Object.assign(uniforms.uLamp.value, { x: -.35 + look.x * .9, y: .35 + look.y * .7, z: .75 })
    Object.assign(uniforms.uPush.value, { x: pointer.x, y: pointer.y, z: live ? clamp(pointer.speed) : 0 })
    for (const ripple of ripples) if (ripple.w) { ripple.z += dt; if (ripple.z > 3) ripple.w = 0 }

    let easing = false
    for (const [now, wanted, speed] of [[uniforms.uLight.value, goal.light, 8], [uniforms.uLift.value, goal.lift, 9]]) {
      for (let i = 0; i < GROUPS; i++) {
        now[i] = motion ? toward(now[i], wanted[i], speed, dt) : wanted[i]
        if (Math.abs(now[i] - wanted[i]) > .001) easing = true
      }
    }

    // The light and its shadow follow the figure
    const reach = Math.max(seatA.w, seatB.w) * .95 + Math.hypot(seatA.x - seatB.x, seatA.y - seatB.y) * .9
    const eye = sun.shadow.camera
    const cx = seatA.x + (seatB.x - seatA.x) * mix, cy = seatA.y + (seatB.y - seatA.y) * mix
    sun.target.position.set(cx, cy, 0)
    sun.position.set(cx - near.w * .85, cy + near.w * 1.25, near.w * 2)
    eye.left = eye.bottom = -reach
    eye.right = eye.top = reach
    eye.near = 1
    eye.far = near.w * 6
    eye.updateProjectionMatrix()
    sun.shadow.normalBias = reach / 420
    sun.shadow.bias = -.0006
    wall.position.set(0, 0, -near.w * .62)

    const labHere = (a.figure === 'lab' ? 1 - uniforms.uMix.value : 0) + (b.figure === 'lab' ? uniforms.uMix.value : 0)
    sendPackets(clamp(labHere * 4 - 3))

    renderer.render(scene, camera)
    listeners.forEach(listener => listener(labHere))
    dirty = easing

    // Step the resolution down when a device can't keep up
    if (motion && document.visibilityState === 'visible') {
      slow = elapsed > 27 && elapsed < 400 ? slow + 1 : Math.max(0, slow - 2)
      if (slow > 50 && density > .8) {
        density = Math.max(.8, density * .78)
        slow = 0
        resize()
      }
    }
    if (motion || dirty) request()
  }

  function request() {
    if (alive && !frame && !document.hidden) frame = requestAnimationFrame(draw)
  }
  const wake = () => { dirty = true; request() }

  function onMove(event) {
    if (event.pointerType === 'touch') return
    const x = event.clientX - width / 2, y = height / 2 - event.clientY
    if (pointer.seen) pointer.speed = Math.min(1, pointer.speed + Math.hypot(x - pointer.x, y - pointer.y) / 900)
    Object.assign(pointer, { x, y, seen: true })
  }
  const onLeave = () => { pointer.seen = false }
  const onHide = () => { last = performance.now(); wake() }
  let shell = root.clientWidth
  const observer = new ResizeObserver(() => {
    if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize()
    wake()
  })
  observer.observe(canvas)
  observer.observe(root)
  // The chat drawer narrows the page in one step; ease the figures across
  const drawer = new MutationObserver(() => {
    const change = shell - root.clientWidth
    shell = root.clientWidth
    if (change && motion) slide = { dx: change / 2, left: 1, seconds: .5 }
  })
  drawer.observe(document.body, { attributes: true, attributeFilter: ['class'] })

  window.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  document.addEventListener('visibilitychange', onHide)
  document.body.addEventListener('scroll', wake, { passive: true })

  collect()
  resize()
  build('face')
  build(seats[Math.round(progress())]?.figure ?? 'face')
  // Compile in the background so the first frame doesn't block the page
  await renderer.compileAsync(scene, camera)
  if (!alive) return null
  draw(performance.now())

  // Prepare the remaining figures between frames
  const idle = window.requestIdleCallback ?? (callback => setTimeout(callback, 60))
  const queue = names.filter(name => !built.has(name))
  const prepare = () => {
    if (!alive || !queue.length) return
    build(queue.shift())
    idle(prepare, { timeout: 500 })
  }
  await document.fonts?.load('900 104px "Mona Sans Variable"').catch(() => {})
  idle(prepare, { timeout: 800 })

  return {
    count,
    wave(clientX, clientY, strength = 1) {
      if (!motion) return
      const ripple = ripples.reduce((oldest, item) => (item.w ? item.z : 99) > (oldest.w ? oldest.z : 99) ? item : oldest)
      ripple.set(clientX - width / 2, height / 2 - clientY, 0, strength)
      wake()
    },
    grab() { spin.held = true; spin.vx = spin.vy = 0 },
    drag(dx, dy, seconds) {
      if (!motion) return
      const size = Math.min(width, height)
      spin.y += dx / size * 3.4
      spin.x = clamp(spin.x + dy / size * 2, -.7, .7)
      if (seconds > 0) { spin.vy = clamp(dx / size * 3.4 / seconds, -9, 9); spin.vx = 0 }
    },
    drop() { spin.held = false },
    /** Light only these groups; null lights everything. */
    light(groups) {
      goal.light.fill(groups ? 0 : 1)
      if (groups) { goal.light[0] = 1; groups.forEach(group => { goal.light[group] = 1 }) }
      wake()
    },
    lift(group, amount = .05) { goal.lift.fill(0); if (group) goal.lift[group] = amount; wake() },
    route(edges, color) { route = edges; packets.material.color.copy(tone.set(color)); packets.material.emissive.copy(tone); wake() },
    /** Screen position of a homelab service, in CSS pixels. */
    locate(id) {
      const spot = labPoint(id, next)
      if (!spot) return null
      spot.project(camera)
      return { x: (spot.x + 1) / 2 * width, y: (1 - spot.y) / 2 * height }
    },
    onFrame(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    setMotion(value) {
      motion = value
      last = performance.now()
      if (!motion) ripples.forEach(ripple => { ripple.w = 0 })
      wake()
    },
    dispose() {
      alive = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      drawer.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onHide)
      document.body.removeEventListener('scroll', wake)
      blocks.dispose()
      for (const item of [photo, relief, environment, wall.geometry, wall.material, packets.geometry, packets.material, packets, sun.shadow, renderer]) item.dispose()
    },
  }
}
