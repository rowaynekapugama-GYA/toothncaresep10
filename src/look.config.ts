/**
 * Tooth n Care: optional looks GYA can switch on or off (v2.10.0). GYA edits
 * this file; the practice cannot. Change a value, commit, push: Vercel rebuilds.
 *
 * LOOK.toothGlow
 *   A faint glow of the practice's tooth outline (the shape in the logo and on
 *   the illuminated sign in the clinic) behind the text of four dark sections.
 *   Christine asked for it on 21 Nov 2026; on the preview since v2.12.1.
 *   Approved by Christine on 9 Dec 2026 ("yes I still like the glow of the tooth
 *   in background"), so since v2.12.5 it is on for the live website too.
 *     false      nowhere
 *     'preview'  on the staging preview (toothncaresep10.vercel.app) only
 *     true       on the preview and the live website (v2.12.5, the setting now)
 *   It works by one class, tooth-glow, added to the sections listed below. All its
 *   styling is in public/styles/tooth-glow.css and hangs off that class. Do not
 *   add sections to the list without the practice asking.
 *   It sits behind the text, never over it, and the text keeps a contrast ratio of
 *   4.5:1 or better at 1440, 1024 and 390 px wide (checked in v2.12.1).
 */
export const LOOK: { toothGlow: boolean | 'preview' } = {
  toothGlow: true,
}

/** The sections that get the glow, by section key, and what each one is. */
export const TOOTH_GLOW_SECTIONS: Record<string, string> = {
  'faq-05-faq-visits': 'FAQ: Your Visits & Our Practice',
  'laser-dentistry-02-top': 'Laser Dentistry: the banner',
  'laser-dentistry-03-signs': 'Laser Dentistry: What we use the laser for',
  'our-team-04-related-pages': 'Our Team: Related pages',
}
