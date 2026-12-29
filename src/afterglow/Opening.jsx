import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ArrowDown, MessageCircle } from 'lucide-react'
import { about } from '../data/skills'
import { useMotion } from '../hooks/useMotion'
import { PATCHES } from './bars'
import { glyphPath } from './glyphs'
import { go } from './go'
import NameBars from './NameBars'
import { MotionKey } from './Strip'
import StudioClocks from './StudioClocks'
import { ease, easeOut, mix, span, useResize, useScrub } from './useScrub'

const portrait = {
  src: '/hero-portrait.webp',
  srcSet: '/hero-portrait-sm.webp 750w, /hero-portrait.webp 1166w',
  width: 1166, height: 1400, draggable: false, decoding: 'async',
}

function Patches({ ref }) {
  const row = useRef(null)
  function draw() {
    for (const [i, patch] of [...row.current.children].entries()) {
      const { clientWidth: W, clientHeight: H } = patch
      if (!W) return
      const pad = W * .1
      const cap = Math.min(H * .66, W * 1.5)
      const path = patch.querySelector('path')
      path.setAttribute('d', glyphPath(PATCHES[i].letter, W - pad * 2, cap))
      path.setAttribute('transform', `translate(${pad} ${(H - cap) / 2})`)
    }
  }
  useResize(row, draw)
  return (
    <div className="card-foot" ref={ref} aria-hidden="true">
      <div className="castellation">{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</div>
      <div className="patches" ref={row}>
        {PATCHES.map(({ letter, color, ink = '#fff' }) => (
          <div key={letter} style={{ background: color, color: ink }}><svg><path /></svg></div>
        ))}
      </div>
    </div>
  )
}

/**
 * The test card and About share one scene. The card holds still while its bars
 * turn over like slats, and the portrait stays in front of them until the bio
 * has scrolled past.
 */
export default function Opening({ onOpenResume, onToggleTerminal }) {
  const motion = useMotion()
  const scene = useRef(null)
  const stage = useRef(null)
  const foot = useRef(null)
  const face = useRef(null)
  const caption = useRef(null)
  const bars = useRef(null)
  const intro = useRef({ rise: 1 })
  const turned = useRef(0)

  function draw(progress = turned.current) {
    turned.current = progress
    const W = stage.current.clientWidth
    const field = bars.current.root.clientHeight
    const footHeight = foot.current.offsetHeight
    const phone = W < 760
    if (!W) return
    bars.current.set({ flip: span(progress, .1, .86) })

    const drop = span(progress, 0, .34)
    const blocks = foot.current.lastElementChild.children
    for (let i = 0; i < blocks.length; i++) {
      const fall = ease(span(drop, i * .05, .62 + i * .05))
      blocks[i].style.transform = fall ? `translateY(${fall * 105}%)` : ''
    }
    foot.current.firstElementChild.style.transform = drop ? `scaleX(${1 - ease(drop)})` : ''
    if (!phone) caption.current.style.transform = drop ? `translateX(${-104 * ease(drop)}%)` : ''
    caption.current.inert = !phone && drop > .9

    // The portrait's file fades out along its last few percent. The card's foot
    // covers that edge here, and the end of the scene lowers it off the page.
    const height = Math.min(field * (phone ? .73 : .83), W * (phone ? 1.02 : .5)) * 1.09
    const walk = phone ? 0 : ease(span(progress, .3, 1))
    const x = mix(phone ? .5 : .645, .755, walk) * W
    const y = height * .09 + mix(0, footHeight + height * .03, ease(span(progress, .08, .5)))
      + (1 - easeOut(intro.current.rise)) * height
    face.current.style.height = height + 'px'
    face.current.style.transform = `translate(${x - height * 1166 / 2800}px, ${y}px) scale(${1 + .1 * walk})`
  }
  useScrub(scene, draw, { start: 'top top', end: sceneLength, still: 0, smooth: .25 })
  useResize(stage, () => draw())

  useLayoutEffect(() => {
    const ready = () => window.dispatchEvent(new Event('portfolio:hero-ready'))
    if (!motion) {
      intro.current.rise = 1
      bars.current.set({ grown: 1 })
      draw()
      ready()
      return
    }
    const context = gsap.context(() => {
      const part = { rise: 0, grown: 0 }
      const show = () => {
        intro.current.rise = part.rise
        bars.current.set({ grown: part.grown })
        draw()
      }
      const timeline = gsap.timeline({ onUpdate: show, onComplete: ready })
      timeline
        .fromTo('.name-bar', { clipPath: 'inset(0 0 100% 0)' },
          { clipPath: 'inset(0 0 0% 0)', duration: .7, stagger: .055, ease: 'power4.out', clearProps: 'clipPath' }, 0)
        .fromTo(part, { grown: 0 }, { grown: 1, duration: .95, ease: 'power3.inOut' }, .12)
        .fromTo(part, { rise: 0 }, { rise: 1, duration: .85, ease: 'none' }, .3)
        .fromTo('.patches > div', { yPercent: 101 }, { yPercent: 0, duration: .55, stagger: .035, ease: 'power3.out', clearProps: 'transform' }, .35)
        .fromTo('.caption > *', { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: .5, stagger: .07, clearProps: 'all' }, .7)
    }, stage)
    return () => context.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- draw only reads refs
  }, [motion])

  return (
    <div className="opening" ref={scene}>
      <section id="hero" className="stage" ref={stage} aria-label="Hero section">
        <NameBars handle={bars} strip={52} onOpenResume={onOpenResume} />
        <img {...portrait} ref={face} className="stage-face" sizes="(max-width: 767px) 90vw, 50vw"
          alt="Illustrated portrait of Sandeep Pokharel" fetchPriority="high" />
        <Patches ref={foot} />
        <div className="caption" ref={caption}>
          <h1 className="sr-only">Sandeep Pokharel</h1>
          <p className="caption-role">{about.title}</p>
          <p className="caption-line">
            I study Cyber Operations at Dakota State University and keep its people, laptops
            and live broadcasts running. After hours I build my own servers and apps.
          </p>
          <div className="caption-actions">
            <button id="hero-cta-projects" onClick={() => go('projects')}>View my work <ArrowDown size={19} /></button>
            <button id="hero-cta-chat" aria-label="Chat with Digital Sandeep" onClick={onToggleTerminal}>
              <MessageCircle size={19} /> Ask my AI
            </button>
            <MotionKey motion={motion} />
          </div>
        </div>
      </section>
      {motion && <div className="turn-room" />}
      <About motion={motion} />
    </div>
  )
}

const sceneLength = () => '+=' + window.innerHeight * 1.1

function About({ motion }) {
  const script = useRef(null)

  // The bio reads like a teleprompter: words light up as they reach the line.
  useScrub(script, (progress, element) => {
    const words = element.querySelectorAll('i')
    const lit = progress * words.length
    words.forEach((word, i) => { word.style.opacity = clampWord(lit - i) })
  }, { start: 'top 78%', end: 'bottom 52%' })

  return (
    <section id="about" aria-labelledby="about-title">
      <div className="prompter">
        <div>
          <h2 id="about-title">From Kathmandu to Madison</h2>
          <div className="script" ref={script}>
            {about.bio.map(paragraph => (
              <p key={paragraph}>{paragraph.split(' ').map((word, i) => <i key={i}>{word} </i>)}</p>
            ))}
          </div>
        </div>
        {!motion && <img {...portrait} className="prompter-face" sizes="45vw" alt="" loading="lazy" />}
      </div>
      <div className="station">
        <StudioClocks />
        <dl className="facts">
          {about.details.map(({ label, val, sub }) => (
            <div key={label}><dt>{label}</dt><dd>{val}</dd><dd>{sub}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}

const clampWord = value => Math.min(1, Math.max(.16, value / 6))
