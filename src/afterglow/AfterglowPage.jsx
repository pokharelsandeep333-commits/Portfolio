import '@fontsource-variable/anybody/standard.css'
import '@fontsource-variable/schibsted-grotesk'
import './afterglow.css'
import Deck from './Deck'
import Guide from './Guide'
import Homelab from './Homelab'
import Opening from './Opening'
import Projects from './Projects'
import SignOff from './SignOff'
import Strip from './Strip'
import TwoWay from './TwoWay'

// Afterglow is a television test card. See docs/afterglow.md.
export default function AfterglowPage({ onOpenResume, onToggleTerminal }) {
  return (
    <>
      <Strip onOpenResume={onOpenResume} onToggleTerminal={onToggleTerminal} />
      <div className="afterglow">
        <Opening onOpenResume={onOpenResume} onToggleTerminal={onToggleTerminal} />
        <Projects />
        <Homelab />
        <Guide />
        <Deck />
        <TwoWay />
        <SignOff onOpenResume={onOpenResume} />
      </div>
    </>
  )
}
