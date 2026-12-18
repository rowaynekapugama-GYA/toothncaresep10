/**
 * v2.12.11: the home page search ("What brings you to us today?") with scripts
 * switched off. The results are normally written by the page's script as the
 * visitor types. Here the same list is written into the HTML as plain links,
 * inside <noscript>, so a visitor (or an in-app browser) that runs no script
 * still gets every result as an ordinary link to the page itself.
 */
type Entry = { u: string; t: string; d?: string }

const esc = (s: string) => s.replace(/&(?![a-z#0-9]+;)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** The search list held in the page's script, after the go-live changes have been applied to it. */
export function searchEntries(js: string): Entry[] {
  const m = /var IX = (\[[\s\S]*?\]);\s*\n/.exec(js || '')
  if (!m) return []
  try {
    const list = JSON.parse(m[1]) as Entry[]
    return list.filter((e) => e && typeof e.u === 'string' && typeof e.t === 'string' && e.u.startsWith('/'))
  } catch {
    return []
  }
}

/** The marker in the home page's search section that the plain list goes after. */
export const SEARCH_RESULTS_BOX = /<div class="hs-results" id="hsResults"[^>]*><\/div>/

export function plainSearchList(js: string): string {
  const list = searchEntries(js)
  if (!list.length) return ''
  const rows = list
    .map((e) => `<a class="hs-row" href="${esc(e.u)}"><span class="vm-txt"><b>${esc(e.t)}</b>${e.d ? `<span>${esc(e.d)}</span>` : ''}</span></a>`)
    .join('')
  return `<noscript><div class="hs-results hs-results-plain" style="max-height:52vh;overflow:auto">${rows}</div></noscript>`
}
