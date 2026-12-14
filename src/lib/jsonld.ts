import { siteUrl } from '@/lib/urls'
import { applyGoLiveText, offerState } from '@/lib/golive'
import { DEFAULTS } from '@/site.config'

/** Keys whose values are URLs and therefore have to be absolute. */
const URL_KEYS = new Set([
  '@id', 'url', 'image', 'logo', 'sameAs', 'contentUrl', 'thumbnailUrl',
  'item', 'mainEntityOfPage', 'urlTemplate', 'target', 'significantLink',
  'relatedLink', 'primaryImageOfPage',
])

const STAGING = /https?:\/\/toothncare\.vercel\.app/g
const PLACEHOLDER_IMAGE = '/images/img-52e7b1f5ba.webp'

/** An entry marked "offer": "key" (or "a+b") is left out while that offer is switched off (src/golive.config.ts). */
const offerOff = (v: unknown) =>
  !!v && typeof v === 'object' && typeof (v as Record<string, unknown>).offer === 'string'
  && String((v as Record<string, unknown>).offer).split('+').some((k) => !offerState(k.trim()).active)

function walk(node: unknown, key?: string): unknown {
  if (typeof node === 'string') {
    let out = applyGoLiveText(node).replace(STAGING, siteUrl())
    if (key && URL_KEYS.has(key) && out.startsWith('/')) out = siteUrl() + out
    return out
  }
  if (Array.isArray(node)) return node.filter((v) => !offerOff(v)).map((v) => walk(v, key))
  if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'ahpraRegistration' || k === 'ahpraDivision' || k === 'offer') continue
      // v2.12.6: post-nominals from src/team.config.ts; nothing while they are empty
      if (k === 'honorificSuffix' && (typeof v !== 'string' || !v.trim() || v.includes('{{'))) continue
      // the see-through placeholder behind a monogram is not a photo of anyone (Dr Rav, v2.9.1)
      if (k === 'image' && typeof v === 'string' && v.endsWith(PLACEHOLDER_IMAGE)) continue
      out[k] = walk(v, k)
    }
    // AHPRA details from src/team.config.ts: the placeholders "ahpraRegistration"
    // (and "ahpraDivision") become a schema.org identifier once a number is filled
    // in, and leave nothing behind while it is empty.
    const reg = typeof obj.ahpraRegistration === 'string' ? obj.ahpraRegistration.trim() : ''
    if (reg && !reg.includes('{{')) {
      const division = typeof obj.ahpraDivision === 'string' && !obj.ahpraDivision.includes('{{') ? obj.ahpraDivision.trim() : ''
      out.identifier = {
        '@type': 'PropertyValue',
        propertyID: 'AHPRA registration number',
        value: reg,
        ...(division ? { description: `Dental Board of Australia, ${division}` } : {}),
      }
    }
    return out
  }
  return node
}

/** The picture Google is shown for the practice: the site's share picture. */
const PRACTICE_IMAGE = DEFAULTS.ogImage

/**
 * v2.12.10: the practice's own entry (a top-level "Dentist") names the website,
 * a picture and a stable id on every page. Most pages carried the name, address,
 * phone and hours but no "url" or "image", which Google asks for on a local
 * business. Nothing is replaced: a value the page already has is kept.
 */
function withPracticeLinks(node: unknown): unknown {
  const one = (n: unknown): unknown => {
    if (!n || typeof n !== 'object' || Array.isArray(n)) return n
    const o = n as Record<string, unknown>
    const type = o['@type']
    if (!(type === 'Dentist' || (Array.isArray(type) && type.includes('Dentist')))) return n
    const site = siteUrl()
    return {
      ...o,
      '@id': o['@id'] ?? `${site}/#dentist`,
      url: o.url ?? site,
      image: o.image ?? site + PRACTICE_IMAGE,
    }
  }
  if (Array.isArray(node)) return node.map(one)
  if (node && typeof node === 'object' && Array.isArray((node as Record<string, unknown>)['@graph'])) {
    const g = node as Record<string, unknown>
    return { ...g, '@graph': (g['@graph'] as unknown[]).map(one) }
  }
  return one(node)
}

/**
 * Point every URL in a structured data block at the live site and make the
 * relative ones absolute. Unparseable blocks are passed through untouched so a
 * hand edit can never take a page down.
 */
export function rewriteJsonLd(block: string): string {
  try {
    return JSON.stringify(withPracticeLinks(walk(JSON.parse(block))))
  } catch {
    return block.replace(STAGING, siteUrl())
  }
}
