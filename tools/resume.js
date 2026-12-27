import { Buffer } from 'node:buffer'
import { createRequire } from 'node:module'
import PDFDocument from 'pdfkit'
import { about, experience, education, resumeSkills, certifications } from '../src/data/skills.js'
import { projects } from '../src/data/projects.js'

const filename = 'Sandeep-Pokharel-Resume.pdf'

// Run only in Vite. Keep the PDF selectable and in reading order without
// shipping a PDF renderer to the browser or relying on print settings.
export function buildResume() {
  const doc = new PDFDocument({
    size: 'LETTER', margin: 0, bufferPages: true,
    info: { Title: about.name + ' | Resume', Author: about.name },
  })
  const require = createRequire(import.meta.url)
  doc.registerFont('Inter', require.resolve('@fontsource/inter/files/inter-latin-400-normal.woff'))
  doc.registerFont('Inter-Bold', require.resolve('@fontsource/inter/files/inter-latin-700-normal.woff'))
  const chunks = []
  const output = new Promise((resolve, reject) => {
    doc.on('data', chunk => chunks.push(chunk))
    doc.on('end', () => resolve(Buffer.concat(chunks)))
    doc.on('error', reject)
  })
  const ink = '#171719'
  const muted = '#454547'
  const accent = '#bc3c16'
  const margin = 34
  const width = doc.page.width - margin * 2
  let y = 31
  function text(str, size, { x = margin, color = ink, bold = false, link, right = false } = {}) {
    doc.font(bold ? 'Inter-Bold' : 'Inter').fontSize(size).fillColor(color)
    const left = right ? margin + width - doc.widthOfString(str) : x
    doc.text(str, left, y, { width: margin + width - left + 1, lineGap: 1, link })
    return doc.y
  }
  function section(label) {
    y += 13
    text(label.toUpperCase(), 10, { color: accent, bold: true })
    doc.moveTo(136, y + 5).lineTo(margin + width, y + 5).lineWidth(0.6).stroke('#ceccc9')
    y += 20
  }
  function entry(name, date, bullets, link, source) {
    text(name, 10, { bold: true, link })
    if (date) text(date, 9, { color: muted, right: true })
    if (source) text('GitHub', 9, { color: accent, right: true, link: source })
    y += 14
    for (const bullet of bullets) {
      text('•', 9, { color: accent })
      y = text(bullet, 9.5, { x: margin + 11, color: muted }) + 1
    }
    y += 6
  }
  const { contact } = about
  doc.rect(margin, y, 4, 24).fill('#ff6336')
  text(about.name, 26, { bold: true, x: margin + 14 })
  y += 11
  text(contact.location, 10, { color: muted, right: true })
  y += 21
  text(contact.email, 10, { link: 'mailto:' + contact.email })
  text(new URL(contact.portfolio).hostname, 10, { x: 222, link: contact.portfolio })
  text('LinkedIn', 10, { x: 477, color: accent, link: contact.linkedin })
  text('GitHub', 10, { right: true, color: accent, link: contact.github })
  y += 16
  section('Experience')
  for (const job of experience) {
    entry(job.role + '  ·  ' + job.org, job.period, job.resumeBullets ?? job.bullets, job.orgLink)
  }
  section('Projects')
  for (const p of projects.filter(p => !p.hideOnResume)) {
    entry(p.resumeTitle || p.title, null, p.resumeHighlights ?? p.highlights.slice(0, 2), p.demo, p.github)
  }
  section('Education')
  for (const edu of education) entry(edu.school + '  ·  ' + edu.degree, edu.period, edu.bullets)
  if (certifications.length) {
    section('Credentials')
    for (const cert of certifications) entry(cert.name + '  ·  ' + cert.issuer, cert.date, [], cert.href)
  }
  section('Skills')
  for (const group of resumeSkills) {
    text(group.category, 9.5, { bold: true })
    y = text(group.items.join(', '), 9.5, { x: 136, color: muted }) + 2
  }
  if (y > doc.page.height - 20 || doc.bufferedPageRange().count !== 1) {
    throw new Error('Resume exceeds one page at ' + y + '. Shorten the print-specific copy.')
  }
  doc.end()
  return output
}

export function resumePlugin() {
  return {
    name: 'portfolio-resume',
    configureServer(server) {
      server.middlewares.use('/' + filename, async (_req, res, next) => {
        try {
          const pdf = await buildResume()
          res.setHeader('Content-Type', 'application/pdf')
          res.end(pdf)
        } catch (error) {
          next(error)
        }
      })
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: filename, source: await buildResume() })
    },
  }
}
