// The address is the only stored choice. A clean portfolio URL always opens Classic.
export function isAfterglow() {
  return new URLSearchParams(window.location.search).get('view') === 'afterglow'
}

// Links between the site's own pages keep the design the visitor chose.
export function siteHref(href) {
  if (!isAfterglow()) return href
  const [path, hash] = href.split('#')
  return `${path}?view=afterglow${hash ? '#' + hash : ''}`
}

export function designHref(afterglow) {
  const url = new URL(window.location.href)
  if (afterglow) url.searchParams.set('view', 'afterglow')
  else url.searchParams.delete('view')
  url.hash = ''
  return url.href
}
