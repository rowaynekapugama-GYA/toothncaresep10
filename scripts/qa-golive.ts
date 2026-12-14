/**
 * The go-live switches (src/lib/golive.ts) on fixed dates, so a change to them
 * cannot quietly show an unconfirmed offer or hide a confirmed one. The offers
 * are switched on and off in memory here only; src/golive.config.ts is not
 * touched. npm run qa:golive
 */
import { OFFERS } from '../src/golive.config'
import { applyGoLive, applyGoLiveText, applyGoLiveScript, sectionHidden, goLiveTokens, offerState } from '../src/lib/golive'
import fs from 'node:fs'
let failed = 0
const ok = (name: string, v: boolean) => { if (!v) failed++; console.log(`${v ? 'PASS' : 'FAIL'}  ${name}`) }
// v2.12.0: the real settings first. Every offer that shows on the website must have its period
// (ongoing, or a start and end date); previewOnly is for the staging preview and must not be
// left on an offer without one.
// v2.12.5: a booking term (term: true, the Saturday deposit) is not an offer and needs no period; it may
// show on the preview for approval, and never on the real domain until ongoing is set.
for (const [key, o] of Object.entries(OFFERS) as [string, { ongoing: boolean; start: string; end: string; previewOnly?: boolean; term?: boolean }][]) {
  const period = o.ongoing || (/^\d{4}-\d{2}-\d{2}$/.test(o.start) && /^\d{4}-\d{2}-\d{2}$/.test(o.end))
  if (o.term) { ok(`settings: ${key} is a booking term, ${period ? 'on' : o.previewOnly ? 'on the preview only, for approval' : 'off'}`, period || !offerState(key, '2026-12-10', true).active); continue }
  ok(`settings: ${key} ${period ? 'has its offer period' : 'stays off until it has an offer period'}`, period || !o.previewOnly)
}
// v2.12.1: the whitening card and the Teeth Whitening price sentence, with the real settings. The kit
// shows exactly when whiteningKit is on, in the same words on both pages; "discounted rate" and
// "half price" show only when whiteningDiscount is on (it needs the usual price beside it).
{
  const field = (file: string, has: string) => {
    for (const s of JSON.parse(fs.readFileSync(file, 'utf8')).sections) for (const f of s.fields) if (String(f.value).includes(has)) return String(f.value)
    return ''
  }
  const KIT = 'take-home whitening kit valued at $350 at no extra cost'
  const card = applyGoLive(field('content/pages/offers.json', 'Professional whitening completed'))
  const page = applyGoLive(field('content/pages/teeth-whitening.json', 'Philips ZOOM in-chair whitening is $750'))
  const kitOn = (OFFERS as Record<string, { ongoing: boolean }>).whiteningKit.ongoing
  const discountOn = (OFFERS as Record<string, { ongoing: boolean }>).whiteningDiscount.ongoing
  ok(`settings: whitening card ${kitOn ? 'shows' : 'leaves out'} the $350 kit`, card.includes(KIT) === kitOn)
  ok(`settings: Teeth Whitening ${kitOn ? 'shows' : 'leaves out'} the $350 kit, in the same words`, page.includes(KIT) === kitOn && page.includes('$750'))
  ok(`settings: no "discounted rate" or "half price" ${discountOn ? '(switched on)' : 'on either page'}`, discountOn || !/discounted rate|half price/i.test(card + page))
}
// the checks below test the switches themselves, from a known starting point
for (const o of Object.values(OFFERS) as { ongoing: boolean; start: string; end: string; previewOnly?: boolean }[]) Object.assign(o, { previewOnly: false, ongoing: false, start: '', end: '' })
const offers = JSON.parse(fs.readFileSync('content/pages/offers.json', 'utf8'))
const tpl = offers.sections.find((s: any) => s.key === 'offers-03-current').template as string
const idx = JSON.parse(fs.readFileSync('content/pages/index.json', 'utf8')).bodyScripts[0].inline as string
// v2.12.6: the price comes from OFFERS.newPatient.price ({{site:newPatientPrice}} in the pages)
const PRICE = `$${(OFFERS.newPatient as { price?: number }).price}`
ok(`settings: new patient price is ${PRICE}`, /^\$\d+$/.test(PRICE))
const span = `What the <span class="offer offer-newPatient">${PRICE} </span>first visit actually involves.`
ok('off: card markers removed', !/<!--offer:newPatient/.test(applyGoLive(tpl, '2026-11-23')) && !applyGoLive(tpl, '2026-11-23').includes('{{site:newPatientPrice}}'))
ok('off: inline span removed', applyGoLive(span, '2026-11-23') === 'What the first visit actually involves.')
ok('off: section hidden', sectionHidden({ 'data-offer': 'newPatient' }, '2026-11-23'))
ok('off: search entry neutral', !applyGoLiveScript(idx, '2026-11-23').includes(PRICE) && !applyGoLiveScript(idx, '2026-11-23').includes('{{site:'))
// v2.11.1: previewOnly shows an offer on the staging preview, never on the real domain
Object.assign(OFFERS.newPatient, { previewOnly: true })
ok('previewOnly: on for the staging preview', offerState('newPatient', '2026-12-07', false).active)
ok('previewOnly: off for www.toothncare.com.au', !offerState('newPatient', '2026-12-07', true).active)
Object.assign(OFFERS.newPatient, { previewOnly: false })
ok('without previewOnly: off on the staging preview too', !offerState('newPatient', '2026-12-07', false).active)
Object.assign(OFFERS.newPatient, { start: '2026-11-23', end: '2026-12-31' })
ok('dated, before start: still off', sectionHidden({ 'data-offer': 'newPatient' }, '2026-11-22'))
ok('dated, first day: on', !sectionHidden({ 'data-offer': 'newPatient' }, '2026-11-23'))
ok('dated, last day: on, with end date for the browser', applyGoLive(span, '2026-12-31').includes('data-offer-end="2026-12-31"'))
ok('dated, day after: off again', applyGoLive(span, '2027-01-01') === 'What the first visit actually involves.')
ok('on: search entry as approved, with the price', applyGoLiveScript(idx, '2026-12-01').includes(`"d": "${PRICE} or no-gap first visit for new patients."`) && !applyGoLiveScript(idx, '2026-12-01').includes('{{site:'))
ok(`on: description names the ${PRICE} visit`, goLiveTokens('2026-12-01').offersSummary.startsWith(`New patient visit for ${PRICE}`))
ok('newPatient+seniors needs both', applyGoLive('<!--offer:newPatient+seniors-->X<!--/offer-->', '2026-12-01') === '')
Object.assign(OFFERS.seniors, { ongoing: true })
ok('newPatient+seniors both on: shown, ends with the dated one', applyGoLive('<!--offer:newPatient+seniors-->X<!--/offer-->', '2026-12-01').includes('offer-end:2026-12-31'))
Object.assign(OFFERS.whitening, { ongoing: true, priceConfirmed: false })
ok('whitening ongoing but price not confirmed: off', applyGoLiveText('ZOOM<span class="offer offer-whitening"> at a discounted rate</span>') === 'ZOOM')
Object.assign(OFFERS.whitening, { priceConfirmed: true })
ok('whitening price confirmed: on, mark removed in text', applyGoLiveText('ZOOM<span class="offer offer-whitening"> at a discounted rate</span>') === 'ZOOM at a discounted rate')
ok('a class that only starts with offer (offer-tag) is left alone', applyGoLive('<span class="offer-tag">New Patients</span>') === '<span class="offer-tag">New Patients</span>')
ok('verify notes always dropped', applyGoLive('A. <span class="verify">[VERIFY] check.</span>') === 'A.')

// v2.12.10: every result in the home page search list leads to a real page (no "name.html")
{
  const known = new Set(JSON.parse(fs.readFileSync('content/known-paths.json', 'utf8')) as string[])
  for (const day of ['2026-11-23', '2026-12-01']) {
    const out = applyGoLiveScript(idx, day)
    const addresses = [...out.matchAll(/"u":\s*"([^"]*)"/g)].map((m) => m[1])
    const bad = addresses.filter((a) => !known.has(a.split('#')[0]))
    ok(`search list (${day}): ${addresses.length} results, each a real page${bad.length ? ` - not found: ${bad.join(', ')}` : ''}`, addresses.length > 30 && bad.length === 0)
  }
}

console.log(failed ? `\n${failed} go-live check${failed === 1 ? '' : 's'} failed` : '\ngo-live switches: all checks passed')
process.exit(failed ? 1 : 0)
