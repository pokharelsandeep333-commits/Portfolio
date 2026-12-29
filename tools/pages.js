// Gives each project page (src/data/pages.js) an HTML file of its own at build
// time: the home page's final HTML with that page's title, description, share
// tags, structured data and crawler text. React then draws it from the address.
// nginx/default.conf serves /shiftsentry from shiftsentry.html, and so on.
import { pages, inlineParts } from '../src/data/pages.js'
import { about } from '../src/data/skills.js'
import { buildStaticHtml, escape, list, link } from './staticContent.js'

const site = 'https://sandeeppokharel.com.np'
const absolute = href => href.startsWith('/') ? site + href : href

const inline = text => inlineParts(text).map(part => {
  if (part.href) return link(absolute(part.href), part.text)
  return part.code ? `<code>${escape(part.text)}</code>` : escape(part.text)
}).join('')

function blockHtml(block) {
  if (block.flow) return `<ol>${block.flow.map(([name, note]) => `<li><strong>${escape(name)}:</strong> ${escape(note)}</li>`).join('')}</ol>`
  if (block.list) return `<ul>${block.list.map(item => `<li>${inline(item)}</li>`).join('')}</ul>`
  if (block.table) {
    const row = (cells, tag) => `<tr>${cells.map(cell => `<${tag}>${escape(cell)}</${tag}>`).join('')}</tr>`
    return `<table>${row(block.table.head, 'th')}${block.table.rows.map(cells => row(cells, 'td')).join('')}</table>`
  }
  return `${block.h ? `<h3>${inline(block.h)}</h3>` : ''}<p>${inline(block.p)}</p>`
}

export function pageStaticHtml(page) {
  const links = items => items.map(({ label, href }) => link(absolute(href), label)).join(' | ')
  return [
    '<main class="static-summary"><article><header>',
    `<h1>${escape(page.heading.join(' '))}</h1><p>${escape(page.lead)}</p><p>${links(page.actions)}</p>`,
    '</header>',
    list(page.facts.map(([label, value]) => `${label}: ${value}`)),
    page.image ? `<p>${escape(page.image.alt)}</p>` : '',
    ...page.sections.map(({ title, blocks }) => `<section><h2>${escape(title)}</h2>${blocks.map(blockHtml).join('')}</section>`),
    `<p>By ${link(site + '/', about.name)}. ${links(page.links)}</p>`,
    '</article></main>',
  ].join('')
}

function structuredData(json, page) {
  const data = JSON.parse(json)
  const url = site + page.path
  data['@graph'] = [
    ...data['@graph'].filter(item => item['@type'] !== 'ProfilePage'),
    {
      '@type': 'Article', '@id': `${url}#article`, url, mainEntityOfPage: url,
      headline: page.heading.join(' '), description: page.description, inLanguage: 'en',
      image: `${site}/og-image.png`,
      author: { '@id': `${site}/#person` }, publisher: { '@id': `${site}/#person` },
      isPartOf: { '@id': `${site}/#website` },
    },
    {
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: about.name, item: `${site}/` },
        { '@type': 'ListItem', position: 2, name: page.nav, item: url },
      ],
    },
  ]
  return JSON.stringify(data).replaceAll('<', '\\u003c')
}

// `html` is the finished home page, crawler text included.
export function buildPageHtml(html, page) {
  const title = escape(page.title)
  const description = escape(page.description)
  const url = site + page.path
  const replacements = [
    [/<title>[^<]*<\/title>/, `<title>${title}</title>`],
    [/(<link rel="canonical" href=")[^"]*/, `$1${url}`],
    [/(<meta property="og:url" content=")[^"]*/, `$1${url}`],
    [/(<meta property="og:type" content=")[^"]*/, '$1article'],
    [/(<meta name="description" content=")[^"]*/, `$1${description}`],
    [/(<meta property="og:title" content=")[^"]*/, `$1${title}`],
    [/(<meta property="og:description" content=")[^"]*/, `$1${description}`],
    [/(<meta name="twitter:title" content=")[^"]*/, `$1${title}`],
    [/(<meta name="twitter:description" content=")[^"]*/, `$1${description}`],
    [/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (_, open, json, close) => open + structuredData(json, page) + close],
    [buildStaticHtml(), () => pageStaticHtml(page)],
  ]
  for (const [find, value] of replacements) {
    const next = html.replace(find, value)
    if (next === html) throw new Error(`pages: ${String(find).slice(0, 60)} not found in index.html`)
    html = next
  }
  // Tags that only describe the home page: its hero images and profile names.
  return html
    .replace(/\s*<!-- Hero LCP images[^>]*-->/, '')
    .replace(/\s*<link rel="preload" as="image"[^>]*>/g, '')
    .replace(/\s*<meta property="profile:[^>]*>/g, '')
}

export function pagesPlugin() {
  return {
    name: 'portfolio-pages',
    enforce: 'post',
    // The dev server draws every address from index.html.
    transformIndexHtml: {
      order: 'post',
      handler(html, { originalUrl }) {
        const pathname = originalUrl && new URL(originalUrl, site).pathname
        const page = pages.find(({ path }) => path === pathname)
        return page ? buildPageHtml(html, page) : html
      },
    },
    generateBundle: {
      order: 'post',
      handler(_options, bundle) {
        const home = bundle['index.html']
        if (!home) this.error('portfolio-pages: index.html is not in the bundle')
        for (const page of pages) {
          this.emitFile({ type: 'asset', fileName: page.path.slice(1) + '.html', source: buildPageHtml(String(home.source), page) })
        }
      },
    },
  }
}
