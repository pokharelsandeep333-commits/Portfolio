import { useRef } from 'react'
import { ease, span, useScrub } from './useScrub'

const shapes = {
  climb: [.12, .24, .38, .52, .68, .84, 1],
  fall: [1, .84, .68, .52, .38, .24, .12],
  valley: [1, .62, .34, .14, .34, .62, 1],
  peak: [.14, .4, .7, 1, .7, .4, .14],
}

/** Seven columns of the next section's color rise over the one before it. */
export default function Seam({ shape = 'climb' }) {
  const root = useRef(null)
  const heights = shapes[shape]
  useScrub(root, (progress, element) => {
    heights.forEach((height, i) => {
      const grown = ease(span(progress, (1 - height) * .3, .72 + (1 - height) * .28))
      element.children[i].style.transform = `scaleY(${height * grown})`
    })
  }, { start: 'top bottom', end: 'bottom 45%', smooth: .2 })
  return <div className="seam" ref={root} aria-hidden="true">{heights.map((_, i) => <i key={i} />)}</div>
}
