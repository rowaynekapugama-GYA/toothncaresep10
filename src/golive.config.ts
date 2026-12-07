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
   * true: shown on the staging preview (toothncaresep10.vercel.app) with its full
   * wording before its period is confirmed, so the practice can review it. It
   * still stays off www.toothncare.com.au until ongoing or start and end are set.
   */
  previewOnly?: boolean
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
  /** $199 or no-gap new patient first visit (homepage, Offers, New Patients, suburb pages, costs, FAQ). */
  // v2.11.1: on the staging preview for the practice to review (Rowayne, 7 Dec 2026). Not on
  // www.toothncare.com.au until the period and conditions are confirmed (docs/GO-LIVE.md 7e).
  newPatient: { label: 'New patient first visit ($199 or no-gap)', ongoing: false, start: '', end: '', previewOnly: true },
  /** 5% off treatment for patients 60 and over (Offers, Payment Options). */
  seniors: { label: 'Seniors discount (5%, 60 and over)', ongoing: false, start: '', end: '' },
  /**
   * Philips ZOOM in-chair whitening at a discounted rate (Offers, Teeth Whitening).
   * Price from Nish via Christine, 21 Nov 2026: $750, including a take-home
   * whitening kit valued at $350 at no extra cost. Still needed before it can
   * show: the offer period, and the usual price behind "discounted rate".
   */
  // v2.11.1: on the staging preview for review (Rowayne, 7 Dec 2026); off on www until confirmed
  whitening: { label: 'Philips ZOOM in-chair whitening ($750)', ongoing: false, start: '', end: '', priceConfirmed: true, previewOnly: true },
} satisfies Record<string, Offer>

export type OfferKey = keyof typeof OFFERS
