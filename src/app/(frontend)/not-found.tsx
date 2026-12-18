import { DEFAULTS } from '@/site.config'
import { siteTokens } from '@/lib/site'
import { FALLBACK_CSS, FallbackBody } from '@/components/Fallback'

/**
 * v2.12.11: a real page, written into the HTML itself. Unknown addresses are
 * normally answered by src/proxy.ts with the practice's own 404 page. This is
 * what shows on the rare address that reaches the site without going through it
 * (before v2.12.11 this returned nothing, which was a blank white page: the one
 * Christine saw on 17 Dec 2026 after tapping a search result).
 */
export default function NotFound() {
  const t = siteTokens()
  return (
    <>
      <meta name="robots" content="noindex" />
      <style dangerouslySetInnerHTML={{ __html: FALLBACK_CSS }} />
      <FallbackBody
        label="Page not found"
        heading="That page isn’t here"
        text="The link may be old, or the address may have a typing slip in it. These will get you back on track."
        phone={t.phone ?? ''}
        phoneHref={t.phoneHref ?? ''}
        practice={DEFAULTS.practiceName}
      />
    </>
  )
}
