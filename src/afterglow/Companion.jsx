import { useEffect, useState } from 'react'

// He stays in the corner after the hero, says one useful thing per chapter and
// opens the AI chat.
const lines = {
  about: 'Drag the globe to spin it.',
  homelab: 'Pick a route. I’ll light it up.',
  projects: 'Curious about one? Ask me.',
  experience: 'This is my day job. Ask me about it.',
  skills: 'Point at a group to find its tower.',
}

export default function Companion({ scene, onToggleTerminal }) {
  const [chapter, setChapter] = useState('')
  const [said, setSaid] = useState('')

  useEffect(() => {
    function update() {
      const middle = window.innerHeight * .6
      const ids = [...Object.keys(lines), 'contact']
      setChapter(ids.findLast(id => document.getElementById(id)?.getBoundingClientRect().top < middle) ?? '')
    }
    update()
    document.body.addEventListener('scroll', update, { passive: true })
    return () => document.body.removeEventListener('scroll', update)
  }, [])

  // The line shows for a few seconds per chapter, then only his face stays
  useEffect(() => {
    if (!chapter) return
    const timer = setTimeout(() => setSaid(chapter), 4000)
    return () => clearTimeout(timer)
  }, [chapter])

  const line = scene ? lines[chapter] : lines[chapter] && 'Curious about something? Ask me.'
  return (
    <button className={`companion ${line ? 'is-here' : ''}`} inert={!line} onClick={onToggleTerminal} aria-label="Ask my AI">
      {said !== chapter && <span className="companion-line" key={chapter}>{line}</span>}
      <span className="companion-face" aria-hidden="true" />
    </button>
  )
}
