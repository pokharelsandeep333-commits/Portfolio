import { scrollBehavior } from '../hooks/useMotion'

export function go(id) {
  if (id === 'hero') document.body.scrollTo({ top: 0, behavior: scrollBehavior() })
  else document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior() })
}
