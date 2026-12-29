// Builds /llms.txt (https://llmstxt.org) from src/data at build time, so the
// plain-text summary for AI crawlers never drifts from the site and resume.
// Visitor-facing text: no em or en dashes, same content rules as src/data.
import { about, experience, education, skills } from '../src/data/skills.js'
import { projects } from '../src/data/projects.js'
import { pages } from '../src/data/pages.js'

export function buildLlmsTxt() {
  const projectLines = projects.map(project => {
    const href = project.demo || project.github
    const title = href ? `[${project.title}](${href})` : project.title
    const source = project.github && project.github !== href ? ` Source: ${project.github}` : ''
    return `- ${title}: ${project.description}${source}`
  })

  const roleLines = experience.map(job => `- ${job.role}, ${job.org} (${job.period}). ${job.bullets[0]}`)
  const schoolLines = education.map(school => `- ${school.degree}, ${school.school} (${school.period}). ${school.bullets[0]}`)
  const skillLines = skills.map(group => `- ${group.category}: ${group.items.join(', ')}`)

  return [
    `# ${about.name}`,
    '',
    `> ${about.title} at DSU Information Technology Services and Cyber Operations student at Dakota State University in Madison, South Dakota. Runs a self-hosted cloud, a Wazuh home SOC, and a public encrypted DNS server, and builds web and AI apps.`,
    '',
    about.bio.join('\n\n'),
    '',
    '## Projects',
    '',
    ...projectLines,
    '',
    '## Project write-ups',
    '',
    ...pages.map(page => `- [${page.nav}](https://sandeeppokharel.com.np${page.path}): ${page.description}`),
    '',
    '## Experience',
    '',
    ...roleLines,
    '',
    '## Education',
    '',
    ...schoolLines,
    '',
    '## Skills',
    '',
    ...skillLines,
    '',
    '## Links',
    '',
    `- [Portfolio](${about.contact.portfolio})`,
    `- [GitHub](${about.contact.github})`,
    `- [LinkedIn](${about.contact.linkedin})`,
    `- Email: ${about.contact.email}`,
    '',
  ].join('\n')
}

export function llmsTxtPlugin() {
  return {
    name: 'portfolio-llms-txt',
    configureServer(server) {
      server.middlewares.use('/llms.txt', (_req, res) => {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(buildLlmsTxt())
      })
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: buildLlmsTxt() })
    },
  }
}
