// Writes the portfolio's text into <div id="root"> at build time, from the
// same src/data modules the React app reads. Crawlers that do not run
// JavaScript (GPTBot, PerplexityBot, link previews) get the real content
// instead of an empty div. createRoot() clears #root on its first render, so
// JavaScript visitors only ever see the React page; index.html hides this
// block visually until then and shows it styled when scripting is off.
// Visitor-facing text: no em or en dashes, same content rules as src/data.
import { about, experience, education, skills } from '../src/data/skills.js'
import { projects } from '../src/data/projects.js'

const ROOT = '<div id="root"></div>'

export const escape = value => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')

export const list = items => `<ul>${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`
export const link = (href, label) => `<a href="${escape(href)}" rel="noopener noreferrer">${escape(label)}</a>`

function projectHtml(project) {
  const links = [
    project.page && link('https://sandeeppokharel.com.np' + project.page, `${project.title} write-up`),
    project.demo && link(project.demo, `${project.title} live site`),
    project.github && link(project.github, `${project.title} source on GitHub`),
  ].filter(Boolean)
  return [
    '<article>',
    `<h3>${escape(project.title)}</h3>`,
    `<p>${escape(project.description)}</p>`,
    project.highlights?.length ? list(project.highlights) : '',
    project.stack?.length ? `<p>Stack: ${escape(project.stack.join(', '))}</p>` : '',
    links.length ? `<p>${links.join(' | ')}</p>` : '',
    '</article>',
  ].join('')
}

export function buildStaticHtml() {
  const jobs = experience.map(job => [
    `<h3>${escape(job.role)}</h3>`,
    `<p>${escape(`${job.org}, ${job.location}. ${job.period}.`)}</p>`,
    list(job.bullets),
  ].join(''))

  const schools = education.map(school => [
    `<h3>${escape(school.degree)}</h3>`,
    `<p>${escape(`${school.school}, ${school.location}. ${school.period}.`)}</p>`,
    list(school.bullets),
  ].join(''))

  return [
    '<main class="static-summary">',
    '<header>',
    `<h1>${escape(about.name)}</h1>`,
    `<p>${escape(`${about.title} at DSU Information Technology Services. Cyber Operations student at Dakota State University, ${about.contact.location}.`)}</p>`,
    '</header>',
    '<section><h2>About</h2>',
    ...about.bio.map(paragraph => `<p>${escape(paragraph)}</p>`),
    '</section>',
    '<section><h2>Experience and education</h2>',
    ...jobs,
    ...schools,
    '</section>',
    '<section><h2>Projects</h2>',
    ...projects.map(projectHtml),
    '</section>',
    '<section><h2>Skills</h2>',
    `<ul>${skills.map(group => `<li><strong>${escape(group.category)}:</strong> ${escape(group.items.join(', '))}</li>`).join('')}</ul>`,
    '</section>',
    '<section><h2>Contact</h2>',
    '<ul>',
    `<li>${link(`mailto:${about.contact.email}`, about.contact.email)}</li>`,
    `<li>${link(about.contact.linkedin, 'LinkedIn')}</li>`,
    `<li>${link(about.contact.github, 'GitHub')}</li>`,
    '</ul>',
    '</section>',
    '</main>',
  ].join('')
}

export function injectStaticContent(html) {
  if (!html.includes(ROOT)) throw new Error(`staticContent: ${ROOT} not found in index.html`)
  return html.replace(ROOT, `<div id="root">${buildStaticHtml()}</div>`)
}

export function staticContentPlugin() {
  return {
    name: 'portfolio-static-content',
    transformIndexHtml: injectStaticContent,
  }
}
