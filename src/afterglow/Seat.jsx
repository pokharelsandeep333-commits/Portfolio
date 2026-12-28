import { useRef } from 'react'

// A place on the page for a 3D figure. The scene reads its position; the seat
// itself only handles touch: drag to turn the figure, click to send a wave.
export default function Seat({ figure, scale, scene, className = '', onPoke, children }) {
  const drag = useRef(null)

  function down(event) {
    if (event.button) return
    drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, moved: 0 }
    if (event.pointerType !== 'touch') event.currentTarget.setPointerCapture?.(event.pointerId)
    scene?.grab()
  }
  function move(event) {
    const from = drag.current
    if (!from) return
    const dx = event.clientX - from.x, dy = event.clientY - from.y
    scene?.drag(dx, dy, (event.timeStamp - from.time) / 1000)
    drag.current = { x: event.clientX, y: event.clientY, time: event.timeStamp, moved: from.moved + Math.abs(dx) + Math.abs(dy) }
  }
  function up(event) {
    if (!drag.current) return
    if (event.type === 'pointerup' && drag.current.moved < 6) {
      scene?.wave(event.clientX, event.clientY)
      onPoke?.()
    }
    drag.current = null
    scene?.drop()
  }

  return (
    <div className={`seat ${className}`} data-figure={figure} data-scale={scale}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {figure === 'face' && <img className="seat-photo" src="/hero-portrait.webp"
        srcSet="/hero-portrait-sm.webp 750w, /hero-portrait.webp 1166w" sizes="(max-width: 767px) 90vw, 46vw"
        width="1166" height="1400" alt="Illustrated portrait of Sandeep Pokharel" draggable="false" />}
      {children}
    </div>
  )
}
