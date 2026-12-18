import type { ReactElement, ReactNode } from 'react'
import RawPart from '@/components/RawPart'
import EnquiryScript from '@/components/EnquiryScript'
import { BEFORE_AFTER_COMING_SOON, LOOK, TOOTH_GLOW_SECTIONS } from '@/look.config'
import StickyBar from '@/components/StickyBar'
import MenuAssist from '@/components/MenuAssist'
import { getChrome, isEmptySlot, type Page } from '@/lib/content'
import { rewriteJsonLd } from '@/lib/jsonld'
import { siteTokens } from '@/lib/site'
import { applyTokens } from '@/lib/tokens'
import { OFFER_EXPIRY_SCRIPT, applyGoLiveScript, buildIsForLiveDomain, offerReport, sectionHidden } from '@/lib/golive'
import { SEARCH_RESULTS_BOX, plainSearchList } from '@/lib/search-list'

/** v2.12.1: the tooth glow (src/look.config.ts) is on for this build. Approved 9 Dec 2026, on everywhere since v2.12.5. */
const toothGlowOn = (): boolean => LOOK.toothGlow === true || (LOOK.toothGlow === 'preview' && !buildIsForLiveDomain())
/** v2.12.7: the before and after "coming soon" section (src/look.config.ts), preview only for now. */
const comingSoonOn = (): boolean => LOOK.beforeAfterComingSoon === true || (LOOK.beforeAfterComingSoon === 'preview' && !buildIsForLiveDomain())
const escText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
function ComingSoon(): ReactElement {
  const c = BEFORE_AFTER_COMING_SOON
  return (
    <section className="pg ba-soon" id="before-after-coming-soon" aria-labelledby="ba-soon-title">
      <div className="wrap">
        <div className="ba-soon-card rv">
          <img className="ba-soon-tooth" src="/images/tooth-glow.svg" alt="" aria-hidden="true" width="120" height="120" />
          <span className="eyebrow" dangerouslySetInnerHTML={{ __html: escText(c.eyebrow) }} />
          <h2 id="ba-soon-title" dangerouslySetInnerHTML={{ __html: escText(c.heading) }} />
          <p dangerouslySetInnerHTML={{ __html: escText(c.text) }} />
        </div>
      </div>
    </section>
  )
}

function PageStyles({ slug, glow }: { slug: string; glow: boolean }): ReactElement {
  // the order matches the two inline style blocks the approved build shipped,
  // so the cascade resolves exactly as it did there
  return (
    <>
      <link rel="stylesheet" href="/styles/globals.css" precedence="site" />
      <link rel="stylesheet" href={`/styles/pages/${slug}.a.css`} precedence="site" />
      <link rel="stylesheet" href="/styles/common.css" precedence="site" />
      <link rel="stylesheet" href={`/styles/pages/${slug}.b.css`} precedence="site" />
      {/* loaded last so the phone and tablet fixes win */}
      <link rel="stylesheet" href="/styles/mobile-fixes.css" precedence="site" />
      {/* v2.12.1: the tooth glow, only on a page with a glow section and only while switched on */}
      {glow ? <link rel="stylesheet" href="/styles/tooth-glow.css" precedence="site" /> : null}
    </>
  )
}

export default function PageBody({ page }: { page: Page }): ReactElement {
  const { parts } = getChrome()
  const ov = page.chromeOverrides ?? {}
  const tokens = siteTokens()
  const hasForm = page.sections.some((s) => s.template.includes('id="enquiryForm"'))
  const out: ReactNode[] = []
  const glowOn = toothGlowOn()
  let glow = false

  for (const step of page.order) {
    if (step === 'jsonLd') continue

    if (step.startsWith('section:')) {
      const section = page.sections[Number(step.slice(8))]
      // an offer whose period is not confirmed is left off the public page (src/golive.config.ts)
      if (!section || isEmptySlot(section) || sectionHidden(section.attrs)) continue
      if (glowOn && TOOTH_GLOW_SECTIONS[section.key]) {
        // the one class the glow hangs off (public/styles/tooth-glow.css)
        glow = true
        const cls = `${section.attrs?.class ?? ''} tooth-glow`.trim()
        out.push(<RawPart key={section.key} part={{ ...section, attrs: { ...section.attrs, class: cls } }} tokens={tokens} />)
        continue
      }
      if (SEARCH_RESULTS_BOX.test(section.template)) {
        // v2.12.11: the search results as plain links too, for a browser that runs no script
        const plain = plainSearchList(applyGoLiveScript(page.bodyScripts.find((b) => (b.inline ?? '').includes('var IX = '))?.inline ?? ''))
        out.push(<RawPart key={section.key} part={{ ...section, template: section.template.replace(SEARCH_RESULTS_BOX, (box) => box + plain) }} tokens={tokens} />)
        continue
      }
      out.push(<RawPart key={section.key} part={section} tokens={tokens} />)
      if (section.key === BEFORE_AFTER_COMING_SOON.afterSection && comingSoonOn()) {
        const gallery = page.sections.find((s) => s.key === BEFORE_AFTER_COMING_SOON.gallerySection)
        if (!gallery || isEmptySlot(gallery)) out.push(<ComingSoon key="ba-coming-soon" />)
      }
      continue
    }

    if (step.startsWith('script:')) {
      const i = Number(step.slice(7))
      const script = page.bodyScripts[i]
      if (!script) continue
      out.push(
        script.src ? (
          <script key={`s-${i}`} type={script.type ?? undefined} src={script.src} async />
        ) : (
          <script key={`s-${i}`} dangerouslySetInnerHTML={{ __html: applyGoLiveScript(script.inline ?? '') }} />
        ),
      )
      continue
    }

    const part = parts[step]
    if (part) out.push(<RawPart key={step} part={part} overrides={ov[step]} tokens={tokens} />)
    if (step === 'stickyCall') out.push(<StickyBar key="sticky-bar" tokens={tokens} />)
  }

  return (
    <>
      <PageStyles slug={page.slug} glow={glow} />
      {out}
      <MenuAssist />
      {hasForm ? <EnquiryScript tokens={tokens} /> : null}
      {offerReport().some((o) => o.state.active && o.state.end) ? <script dangerouslySetInnerHTML={{ __html: OFFER_EXPIRY_SCRIPT }} /> : null}
      {page.jsonLd.map((block, i) => (
        <script
          key={`ld-${i}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: rewriteJsonLd(applyTokens(block, tokens)) }}
        />
      ))}
    </>
  )
}
