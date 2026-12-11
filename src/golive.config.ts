/**
 * Tooth n Care: the go-live switches (v2.9.0). GYA edits this file; the
 * practice cannot. Change a value, commit, push: Vercel rebuilds.
 *
 * GO_LIVE.goLive
 *   true: no "[VERIFY]" note reaches a public page, and every offer below that
 *   is not confirmed is left out of the public pages (its sections, cards,
 *   FAQ answers and sentences, and the matching structured data).
 *   The dashboard still shows everything, with a dashed outline and a note,
 *   so nothing is lost when the practice edits a page.
 *
 * GO_LIVE.legalApproved
 *   Who at the practice approved the Privacy Policy and Terms, and when. Until
 *   it is filled in, the build and the update script warn that the domain
 *   should not be switched. It changes nothing on the pages (the reviewer
 *   notes on them are left out by goLive above either way).
 *
 * OFFERS
 *   AHPRA: an advertised offer must show its price, what it includes and the
 *   offer period. An offer shows only when its period is known: ongoing: true
 *   (the practice confirms it has no end date), or a start and end date
 *   ('YYYY-MM-DD'). With dates it shows from the start date to the end date
 *   inclusive and then drops off by itself: at the next build, and in the
 *   visitor's browser on the day it ends. The whitening offer also needs
 *   priceConfirmed: true, after its price has been typed into the Offers page.
 *
 *   previewOnly: true shows an offer on the staging preview before its period is
 *   known, so the practice can review it in place. A build for
 *   www.toothncare.com.au still leaves it out until its period is set.
 */

export type Offer = {
  /** How GYA and the dashboard name it. */
  label: string
  /** The practice has said in writing that the offer has no end date. */
  ongoing: boolean
  /** First day, 'YYYY-MM-DD', or ''. */
  start: string
  /** Last day, 'YYYY-MM-DD', or ''. */
  end: string
  /** Only for offers whose price is not yet on the page. */
  priceConfirmed?: boolean
  /**
   * v2.12.6: the offer's price in whole dollars, for an offer whose price is set here rather than
   * typed into each page. The pages say {{site:newPatientPrice}} ("$249") wherever it appears, so a
   * new price is this one edit.
   */
  price?: number
  /**
   * true: shown on the staging preview (toothncaresep10.vercel.app) with its full
   * wording before its period is confirmed, so the practice can review it. It
   * still stays off www.toothncare.com.au until ongoing or start and end are set.
   */
  previewOnly?: boolean
  /**
   * v2.12.5: true for a booking term rather than an advertised offer (the Saturday deposit). It needs no
   * offer period, so previewOnly may show it on the preview while the practice approves the wording; it
   * goes on www.toothncare.com.au only once ongoing is set to true.
   */
  term?: boolean
}

export const GO_LIVE = {
  goLive: true,
  /**
   * Christine confirmed on 20 Nov 2026 that the practice is happy to go ahead
   * with the whole site, which the Privacy Policy and Terms were part of (both
   * on the preview she reviewed, linked from every page's footer). GYA has
   * asked her to confirm in one line that this includes those two pages.
   */
  legalApproved: { by: 'Christine Zammit', date: '2026-11-20', basis: 'approval of the whole site' },
}

export const OFFERS = {
  // v2.12.0: Christine, 7 Dec 2026: all four offers on the old site are current and still
  // available ("Current ones we still have available"). Ongoing until further notice, as the
  // Offers page now says. Wording on the cards is the old site's; nothing added.
  /** $199 or no-gap new patient first visit (homepage, Offers, New Patients, suburb pages, costs, FAQ). */
  // v2.12.6: $249 (was $199). Nish via Christine, 10 Dec 2026 (VA-1950, VA-1949): "Nish would like the new
  // patient offer now $249 instead of $199". The same offer, inclusions and conditions; the no-gap threshold
  // is the same figure as the price, so it moves with it. Every page takes the price from here.
  newPatient: { label: 'New patient first visit ($249 or no-gap)', ongoing: true, start: '', end: '', price: 249 },
  /** 5% seniors discount for patients aged 60 and over (Offers, Payment Options). */
  seniors: { label: 'Seniors discount (5%, 60 and over)', ongoing: true, start: '', end: '' },
  /** Philips ZOOM in-chair whitening, $750 (Offers, Teeth Whitening). */
  whitening: { label: 'Philips ZOOM in-chair whitening ($750)', ongoing: true, start: '', end: '', priceConfirmed: true },

  // Terms the practice has not confirmed yet (docs/GO-LIVE.md 7f and 7g). Their words stay in the
  // pages and the dashboard, outlined, and show on the website once switched on here.
  // whiteningKit is the exception: confirmed, and on since v2.12.1.
  /**
   * v2.12.5: "A $50 deposit is required to book a Saturday appointment." (Christine, 10 Dec 2026: "$50
   * deposit still needed for Saturday appointments."). On Fees & Payments (How you can pay) and in the
   * FAQ (Is there a deposit for Saturday appointments?). It is not tied to the new patient offer: the
   * older "$50 booking deposit for new patients" wording is gone from every page. The wording is for the
   * practice to approve, so it shows on the preview only; once approved, set ongoing: true to put it on
   * www.toothncare.com.au. Not said, because not confirmed: whether it is refundable, how it is paid,
   * or whether it comes off the bill.
   * v2.12.7: "A $50 deposit is required at the time of booking for Saturday appointments." (Christine,
   * 10 Dec 2026, 10:53 PM: mandatory at the time of booking). The website cannot take the deposit: the
   * practice's booking system (Book Online) has to. Still preview only until the practice approves.
   */
  deposit: { label: '$50 deposit for Saturday appointments (wording to approve)', ongoing: false, start: '', end: '', previewOnly: true, term: true },
  /** What the seniors discount applies to, and the FAQ "Can I combine offers?". */
  combining: { label: 'Seniors discount scope and combining offers', ongoing: false, start: '', end: '' },
  /** "at a discounted rate" on whitening: needs the usual price shown beside it ("half price" too). */
  whiteningDiscount: { label: 'Whitening "discounted rate" (needs the usual price)', ongoing: false, start: '', end: '' },
  /**
   * "Includes a take-home whitening kit valued at $350 at no extra cost." v2.12.1: on. Nish supplied
   * these words himself (Rowayne's email of 21 Nov 2026, 4:11 AM: "$750, including a take-home
   * whitening kit valued at $350 at no extra cost") and Christine confirmed on 7 Dec 2026 that the
   * whitening offer is current and ongoing.
   */
  whiteningKit: { label: 'Whitening take-home kit valued at $350', ongoing: true, start: '', end: '' },
} satisfies Record<string, Offer>

export type OfferKey = keyof typeof OFFERS
