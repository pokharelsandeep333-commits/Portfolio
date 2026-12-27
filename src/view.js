// The URL is the only source of truth. Bare and unknown URLs always use Classic.
export const isScrollcraft = new URLSearchParams(window.location.search).get('view') === 'scrollcraft'
