import { Fragment, useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { siteHref } from '../design'
import { inlineParts } from '../data/pages'
import { scrollBehavior } from '../hooks/useMotion'
import './CaseStudy.css'

function SiteLink({ href, children, ...rest }) {
  if (href.startsWith('/')) return <a href={siteHref(href)} {...rest}>{children}</a>
  return <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
}

function Inline({ text }) {
  return inlineParts(text).map((part, i) => {
    if (part.href) return <SiteLink key={i} href={part.href}>{part.text}</SiteLink>
    if (part.code) return <code key={i}>{part.text}</code>
    return <Fragment key={i}>{part.text}</Fragment>
  })
}

// Computers get both screenshots, phones only the phone one.
function Showcase({ src, alt, caption, afterglow }) {
  const file = afterglow ? src.afterglow : src.classic
  return (
    <figure className="case-shot">
      <div>
        <picture>
          <source media="(max-width: 600px)" srcSet={`${file}-phone.webp`} width="780" height="1688" />
          <img src={`${file}.webp`} srcSet={`${file}.webp 1440w, ${file}-2x.webp 2880w`}
            sizes="(max-width: 1150px) 94vw, 1104px" alt={alt} width="1440" height="935" />
        </picture>
        <img className="case-shot-phone" src={`${file}-phone.webp`} srcSet={`${file}-phone-small.webp 390w, ${file}-phone.webp 780w`}
          sizes="177px" alt="" width="780" height="1688" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

function Block({ block, title }) {
  if (block.list) return <ul>{block.list.map(item => <li key={item}><Inline text={item} /></li>)}</ul>
  if (block.flow) return (
    <ol className="case-flow" aria-label={`${title}, step by step`}>
      {block.flow.map(([name, note]) => <li key={name}><strong>{name}</strong><span>{note}</span></li>)}
    </ol>
  )
  if (block.table) return (
    <table className={block.table.total ? 'has-total' : undefined}>
      <thead><tr>{block.table.head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
      <tbody>{block.table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
    </table>
  )
  return <>{block.h && <h3><Inline text={block.h} /></h3>}<p><Inline text={block.p} /></p></>
}

function Contents({ sections }) {
  const [active, setActive] = useState(sections[0].id)

  useEffect(() => {
    const update = () => {
      const { scrollTop, clientHeight, scrollHeight } = document.body
      // The last sections are too short to reach the reading line.
      const atEnd = scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 4
      const line = window.innerHeight * 0.35
      const current = atEnd ? sections.at(-1)
        : sections.findLast(({ id }) => document.getElementById(id)?.getBoundingClientRect().top <= line)
      setActive((current ?? sections[0]).id)
    }
    update()
    document.body.addEventListener('scroll', update, { passive: true })
    return () => document.body.removeEventListener('scroll', update)
  }, [sections])

  return (
    <nav className="case-contents" aria-label="On this page">
      <p>On this page</p>
      <ul>
        {sections.map(({ id, title }) => (
          <li key={id}><a href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={event => {
            event.preventDefault()
            window.history.replaceState(window.history.state, '', '#' + id)
            document.getElementById(id).scrollIntoView({ behavior: scrollBehavior() })
          }}>{title}</a></li>
        ))}
      </ul>
    </nav>
  )
}

export default function CaseStudy({ page, afterglow }) {
  // The home hero sends this signal when its intro ends; analytics waits for it.
  useEffect(() => { window.dispatchEvent(new Event('portfolio:hero-ready')) }, [])

  return (
    <main className={`case ${afterglow ? 'case--afterglow' : ''}`}>
      <div className="case-inner">
        <header className="case-intro">
          <div>
            <p className="section-label">Project</p>
            <h1>{page.heading[0]} <span>{page.heading[1]}</span></h1>
            <p className="case-lead">{page.lead}</p>
            <div className="case-actions">
              {page.actions.map(({ label, href }, i) => (
                <SiteLink key={href} href={href} className={i ? 'btn-outline' : 'btn-primary'}>
                  {label} <ArrowUpRight size={17} aria-hidden="true" />
                </SiteLink>
              ))}
            </div>
          </div>
          <dl className="case-facts">
            {page.facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </header>

        {page.image && <Showcase {...page.image} afterglow={afterglow} />}

        <div className="case-body">
          <Contents sections={page.sections} />
          <div className="case-text">
            {page.sections.map(({ id, title, blocks }) => (
              <section key={id} id={id} aria-labelledby={`${id}-title`}>
                <h2 id={`${id}-title`}>{title}</h2>
                {blocks.map((block, i) => <Block key={i} block={block} title={title} />)}
              </section>
            ))}
            <nav className="case-next" aria-label="Related links">
              {page.links.map(({ label, href }) => <SiteLink key={href} href={href}>{label}</SiteLink>)}
            </nav>
          </div>
        </div>
      </div>
    </main>
  )
}
