import { useEffect, useRef } from 'react'
import { useMotion } from '../hooks/useMotion'

// The 3D canvas. Until it draws its first frame, and wherever WebGL is missing,
// the page shows the plain portrait instead (see `.seat-photo`).
export default function Stage({ page, onReady }) {
  const canvasRef = useRef(null)
  const sceneRef = useRef(null)
  const motion = useMotion()
  const motionRef = useRef(motion)

  useEffect(() => {
    motionRef.current = motion
    sceneRef.current?.setMotion(motion)
  }, [motion])

  useEffect(() => {
    if (typeof WebGL2RenderingContext === 'undefined') { onReady(null, false); return }
    let cancelled = false
    // StrictMode mounts twice, and a canvas only ever gives one context
    const canvas = document.createElement('canvas')
    canvas.className = 'stage'
    canvas.setAttribute('aria-hidden', 'true')
    canvasRef.current.append(canvas)
    const fail = () => { if (!cancelled) onReady(null, false) }
    const lost = event => { event.preventDefault(); sceneRef.current?.dispose(); sceneRef.current = null; fail() }
    canvas.addEventListener('webglcontextlost', lost)

    import('./scene/createScene').then(async ({ createScene }) => {
      if (cancelled) return
      const scene = await createScene(canvas, page.current, { motion: motionRef.current })
      if (cancelled || !scene) { scene?.dispose(); return }
      sceneRef.current = scene
      scene.setMotion(motionRef.current)
      onReady(scene, true)
    }).catch(fail)

    return () => {
      cancelled = true
      canvas.removeEventListener('webglcontextlost', lost)
      sceneRef.current?.dispose()
      sceneRef.current = null
      canvas.remove()
    }
  }, [page, onReady])

  return <div ref={canvasRef} className="stage-holder" />
}
