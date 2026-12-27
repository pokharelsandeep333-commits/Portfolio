// The address is the only stored choice. A clean portfolio URL always opens Classic.
export function isAfterglow() {
  return new URLSearchParams(window.location.search).get('view') === 'afterglow'
}

export function designHref(afterglow) {
  const url = new URL(window.location.href)
  if (afterglow) url.searchParams.set('view', 'afterglow')
  else url.searchParams.delete('view')
  url.hash = ''
  return url.href
}
