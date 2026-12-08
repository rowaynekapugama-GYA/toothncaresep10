import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v2.12.0 (8 December 2026): Christine's email of 7 Dec 2026. All four offers are
 * current, so they show, worded as on the old site, with nothing added:
 *
 *   - Current Offers: the new patient, whitening and seniors cards in the old site's
 *     words, and "Offers current as of 8 December 2026 and ongoing until further notice."
 *   - Wherever else the offers appear (homepage, suburb pages, treatment pages, FAQ and
 *     its structured data): "no-gap with a participating health fund" becomes "no-gap if
 *     your health fund covers (or rebates) $199 or more", as the old site says.
 *   - Terms the practice has not confirmed are marked so they stay off the website until
 *     switched on in src/golive.config.ts: the $50 booking deposit (and its FAQ), the
 *     seniors discount's scope and combining offers, "at a discounted rate" and the $350
 *     take-home kit. Nothing is deleted; the dashboard still shows them, outlined.
 *   - Homepage: an Offers box in the Get to Know Us grid, linking to Current Offers.
 *
 * Each change is made only where the value is still exactly as v2.11.x left it, so
 * anything changed in the dashboard is left alone. A second run changes nothing. On an
 * empty database nothing matches.
 */
type Field = { slug: string; key: string; field: string; old: string; new: string }
type Layout = { slug: string; key: string; old: string; new: string }
type Add = { slug: string; key: string; field: string; kind: string; label: string; value: string }
type Schema = { slug: string; old: string; new: string }
const FIELDS: Field[] = [
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "paragraph-1",
  "old": "Your first visit includes a comprehensive exam, a personalised treatment plan, X-rays, a scale and clean, and fluoride.",
  "new": "Full comprehensive check-up, treatment plan, X-rays, clean and fluoride treatment."
 },
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "list-item-1",
  "old": "Gap waived where your health fund rebates $199 or more",
  "new": "For health fund patients: if your health fund covers a minimum of $199, the gap is waived."
 },
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "list-item-2",
  "old": "Flat $199 if you don&rsquo;t have cover",
  "new": "No health fund: flat rate of $199."
 },
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "paragraph-2",
  "old": "New patients only. A $50 booking deposit applies and is credited against your visit. Health fund rebates vary by policy - we&rsquo;ll confirm yours with HICAPS on the day.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and is credited against your visit.</span>"
 },
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "paragraph-3",
  "old": "Professional whitening completed in the practice in about an hour, at a discounted rate, with your gums and lips protected throughout. Includes a take-home whitening kit valued at $350 at no extra cost.",
  "new": "Professional whitening completed in the practice in about an hour<span class=\"offer offer-whiteningDiscount\">, at a discounted rate</span>, with your gums and lips protected throughout.<span class=\"offer offer-whiteningKit\"> Includes a take-home whitening kit valued at $350 at no extra cost.</span>"
 },
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "paragraph-4",
  "old": "Whitening is only appropriate for some teeth and some conditions - we&rsquo;ll assess yours first and tell you honestly what to expect. <span class=\"verify\">[VERIFY] offer period, and the usual price behind &ldquo;discounted rate&rdquo;, to be confirmed before publishing.</span>",
  "new": "Whitening is only appropriate for some teeth and some conditions - we&rsquo;ll assess yours first and tell you honestly what to expect. <span class=\"verify\">[VERIFY] the usual price, before &ldquo;at a discounted rate&rdquo; or &ldquo;half price&rdquo; can show, and the value of the take-home kit.</span>"
 },
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "paragraph-7",
  "old": "If you&rsquo;re 60 or over, 5% comes off your treatment cost. No card to carry, no hoops - just mention it at reception.",
  "new": "5% seniors discount for patients aged 60 and over."
 },
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "paragraph-8",
  "old": "Applies to treatment fees at this practice. Can&rsquo;t be combined with the new-patient offer.",
  "new": "<span class=\"offer offer-combining\">Applies to treatment fees at this practice. Can&rsquo;t be combined with the new-patient offer.</span>"
 },
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "paragraph-9",
  "old": "Offers current as of August 2026 and subject to change - next review February 2027. If anything here has expired, the price we quote in your treatment plan is the one that stands.",
  "new": "Offers current as of 8 December 2026 and ongoing until further notice."
 },
 {
  "slug": "dentist-ashtonfield",
  "key": "dentist-ashtonfield-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-ashtonfield",
  "key": "dentist-ashtonfield-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "dentist-beresfield-woodberry",
  "key": "dentist-beresfield-woodberry-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-beresfield-woodberry",
  "key": "dentist-beresfield-woodberry-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "dentist-chisholm",
  "key": "dentist-chisholm-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-chisholm",
  "key": "dentist-chisholm-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "dentist-lorn-bolwarra",
  "key": "dentist-lorn-bolwarra-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-lorn-bolwarra",
  "key": "dentist-lorn-bolwarra-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "dentist-maitland",
  "key": "dentist-maitland-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-maitland",
  "key": "dentist-maitland-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "dentist-metford",
  "key": "dentist-metford-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-metford",
  "key": "dentist-metford-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "dentist-morpeth",
  "key": "dentist-morpeth-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-morpeth",
  "key": "dentist-morpeth-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "dentist-rutherford",
  "key": "dentist-rutherford-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-rutherford",
  "key": "dentist-rutherford-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "dentist-tenambit",
  "key": "dentist-tenambit-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-tenambit",
  "key": "dentist-tenambit-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "dentist-thornton",
  "key": "dentist-thornton-09-offer",
  "field": "intro-paragraph-2",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "dentist-thornton",
  "key": "dentist-thornton-09-offer",
  "field": "small-print-1",
  "old": "New patients only. A $50 deposit applies and comes off your visit. Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> Any treatment recommended beyond the first visit is quoted separately. <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "index",
  "key": "index-07-offers",
  "field": "paragraph-1",
  "old": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap with a participating health fund, or a flat $199 without cover.",
  "new": "Your first visit covers a full exam, treatment plan, X-rays, scale and clean, and fluoride - no-gap if your health fund covers $199 or more, or a flat $199 without cover."
 },
 {
  "slug": "index",
  "key": "index-07-offers",
  "field": "paragraph-2",
  "old": "New patients only. A $50 deposit applies and comes off your visit. <a href=\"/offers\">See full offer details and terms</a>.",
  "new": "New patients only.<span class=\"offer offer-deposit\"> A $50 deposit applies and comes off your visit.</span> <a href=\"/offers\">See full offer details and terms</a>."
 },
 {
  "slug": "cosmetic-dentistry",
  "key": "cosmetic-dentistry-06-costs",
  "field": "paragraph-2",
  "old": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only; a $50 booking deposit applies and comes off the visit.",
  "new": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and comes off the visit.</span>"
 },
 {
  "slug": "dental-implants",
  "key": "dental-implants-06-costs",
  "field": "paragraph-2",
  "old": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only; a $50 booking deposit applies and comes off the visit.",
  "new": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and comes off the visit.</span>"
 },
 {
  "slug": "general-dentistry",
  "key": "general-dentistry-06-costs",
  "field": "paragraph-2",
  "old": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only; a $50 booking deposit applies and comes off the visit.",
  "new": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and comes off the visit.</span>"
 },
 {
  "slug": "orthodontics",
  "key": "orthodontics-06-costs",
  "field": "paragraph-2",
  "old": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only; a $50 booking deposit applies and comes off the visit.",
  "new": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and comes off the visit.</span>"
 },
 {
  "slug": "preventative-dentistry",
  "key": "preventative-dentistry-06-costs",
  "field": "paragraph-2",
  "old": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only; a $50 booking deposit applies and comes off the visit.",
  "new": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and comes off the visit.</span>"
 },
 {
  "slug": "restorative-dentistry",
  "key": "restorative-dentistry-06-costs",
  "field": "paragraph-2",
  "old": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only; a $50 booking deposit applies and comes off the visit.",
  "new": "First visit with us? Exam, treatment plan, X-rays, scale and clean and fluoride are no-gap where your fund rebates $199 or more, or a flat $199 without cover. New patients only.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and comes off the visit.</span>"
 },
 {
  "slug": "check-ups",
  "key": "check-ups-07-cost",
  "field": "paragraph-1",
  "old": "<span class=\"offer offer-newPatient\">A new patient examination, treatment plan, X-rays, scale and clean and fluoride is no-gap with a participating health fund rebating $199 or more, or a flat $199 without cover. New patients only, and a $50 booking deposit applies and comes off the visit. </span>Most funds cover two examinations and cleans per year.",
  "new": "<span class=\"offer offer-newPatient\">A new patient examination, treatment plan, X-rays, scale and clean and fluoride is no-gap if your health fund rebates $199 or more, or a flat $199 without cover. New patients only. </span><span class=\"offer offer-deposit\">A $50 booking deposit applies and comes off the visit. </span>Most funds cover two examinations and cleans per year."
 },
 {
  "slug": "new-patients",
  "key": "new-patients-06-offer",
  "field": "paragraph-1",
  "old": "Your first visit, exam, treatment plan, X-rays, scale and clean, fluoride, is no-gap with a participating health fund rebating $199 or more, or a flat $199 without cover. New patients only; a $50 booking deposit applies and is credited against the visit.",
  "new": "Your first visit, exam, treatment plan, X-rays, scale and clean, fluoride, is no-gap if your health fund rebates $199 or more, or a flat $199 without cover. New patients only; a $50 booking deposit applies and is credited against the visit."
 },
 {
  "slug": "new-patients",
  "key": "new-patients-06-offer",
  "field": "paragraph-1",
  "old": "Your first visit, exam, treatment plan, X-rays, scale and clean, fluoride, is no-gap if your health fund rebates $199 or more, or a flat $199 without cover. New patients only; a $50 booking deposit applies and is credited against the visit.",
  "new": "Your first visit, exam, treatment plan, X-rays, scale and clean, fluoride, is no-gap if your health fund rebates $199 or more, or a flat $199 without cover. New patients only.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and is credited against the visit.</span>"
 },
 {
  "slug": "faq",
  "key": "faq-05-faq-visits",
  "field": "paragraph-4",
  "old": "Yes. New patients can book online any time<span class=\"offer offer-newPatient\">, and the first visit is no-gap with a participating health fund rebating $199 or more, or a flat $199 without cover. A $50 booking deposit applies and comes off the visit</span>.",
  "new": "Yes. New patients can book online any time<span class=\"offer offer-newPatient\">, and the first visit is no-gap if your health fund rebates $199 or more, or a flat $199 without cover</span><span class=\"offer offer-deposit\">. A $50 booking deposit applies and comes off the visit</span>."
 },
 {
  "slug": "faq",
  "key": "faq-05-faq-visits",
  "field": "paragraph-8",
  "old": "For new patients it&rsquo;s no-gap where your health fund rebates $199 or more, or a flat $199 without cover - including exam, treatment plan, X-rays, scale and clean, and fluoride. A $50 booking deposit applies and comes off the visit. Full terms on our offers page.",
  "new": "For new patients it&rsquo;s no-gap where your health fund rebates $199 or more, or a flat $199 without cover - including exam, treatment plan, X-rays, scale and clean, and fluoride.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and comes off the visit.</span> Full terms on our offers page."
 },
 {
  "slug": "faq",
  "key": "faq-06-faq-fees",
  "field": "paragraph-1",
  "old": "Your first visit covers a comprehensive examination, personalised treatment plan, X-rays, a scale and clean, and a fluoride treatment. We'll waive the gap where your fund rebates at least $199, or it's a flat $199 without cover. For new patients only; a $50 booking deposit applies and comes off the cost of your visit.",
  "new": "Your first visit covers a comprehensive examination, personalised treatment plan, X-rays, a scale and clean, and a fluoride treatment. We'll waive the gap where your fund rebates at least $199, or it's a flat $199 without cover. For new patients only.<span class=\"offer offer-deposit\"> A $50 booking deposit applies and comes off the cost of your visit.</span>"
 },
 {
  "slug": "teeth-whitening",
  "key": "teeth-whitening-08-cost",
  "field": "paragraph-1",
  "old": "We offer in-chair Philips ZOOM whitening<span class=\"offer offer-whitening\"> at a discounted rate</span> and custom take-home trays.<span class=\"offer offer-whitening\"> Philips ZOOM in-chair whitening is $750, including a take-home whitening kit valued at $350 at no extra cost.</span> Whitening is a cosmetic treatment, so health fund rebates are usually minimal or nil - we&rsquo;ll be clear about that before you book.",
  "new": "We offer in-chair Philips ZOOM whitening<span class=\"offer offer-whiteningDiscount\"> at a discounted rate</span> and custom take-home trays.<span class=\"offer offer-whitening\"> Philips ZOOM in-chair whitening is $750, including a take-home whitening kit valued at $350 at no extra cost.</span> Whitening is a cosmetic treatment, so health fund rebates are usually minimal or nil - we&rsquo;ll be clear about that before you book."
 },
 {
  "slug": "teeth-whitening",
  "key": "teeth-whitening-08-cost",
  "field": "paragraph-1",
  "old": "We offer in-chair Philips ZOOM whitening<span class=\"offer offer-whiteningDiscount\"> at a discounted rate</span> and custom take-home trays.<span class=\"offer offer-whitening\"> Philips ZOOM in-chair whitening is $750, including a take-home whitening kit valued at $350 at no extra cost.</span> Whitening is a cosmetic treatment, so health fund rebates are usually minimal or nil - we&rsquo;ll be clear about that before you book.",
  "new": "We offer in-chair Philips ZOOM whitening<span class=\"offer offer-whiteningDiscount\"> at a discounted rate</span> and custom take-home trays.<span class=\"offer offer-whitening\"> Philips ZOOM in-chair whitening is $750</span><span class=\"offer offer-whiteningKit\">, including a take-home whitening kit valued at $350 at no extra cost</span><span class=\"offer offer-whitening\">.</span> Whitening is a cosmetic treatment, so health fund rebates are usually minimal or nil - we&rsquo;ll be clear about that before you book."
 },
 {
  "slug": "payment-options",
  "key": "payment-options-03-methods",
  "field": "paragraph-6",
  "old": "If you&rsquo;re 60 or over, a 5% discount applies to your treatment. Just mention it at reception.",
  "new": "A 5% seniors discount for patients aged 60 and over. Just mention it at reception."
 }
]
const LAYOUTS: Layout[] = [
 {
  "slug": "faq",
  "key": "faq-06-faq-fees",
  "old": "<!--offer:newPatient+seniors-->",
  "new": "<!--offer:newPatient+seniors+combining-->"
 },
 {
  "slug": "faq",
  "key": "faq-06-faq-fees",
  "old": "</div><!--/offer--><div class=\"acc-item\">\n        <button class=\"acc-head\" type=\"button\" aria-expanded=\"false\"><span class=\"acc-num\">{{text-13}}</span><span class=\"acc-title\">{{text-14}}</span></button>\n        <div class=\"acc-body\"><p>{{paragraph-7}}</p></div>\n      </div>",
  "new": "</div><!--/offer--><!--offer:deposit--><div class=\"acc-item\">\n        <button class=\"acc-head\" type=\"button\" aria-expanded=\"false\"><span class=\"acc-num\">{{text-13}}</span><span class=\"acc-title\">{{text-14}}</span></button>\n        <div class=\"acc-body\"><p>{{paragraph-7}}</p></div>\n      </div><!--/offer-->"
 },
 {
  "slug": "index",
  "key": "index-04-know-us",
  "old": "<span class=\"gk-btn\">{{text-12}}</span>\n        </div>\n      </a>\n",
  "new": "<span class=\"gk-btn\">{{text-12}}</span>\n        </div>\n      </a>\n      <a class=\"gk-card gk-wide rv\" href=\"{{link-address-7}}\">\n        <img src=\"{{image-7}}\" alt=\"{{image-description-alt-text-7}}\" loading=\"lazy\">\n        <div class=\"gk-copy\">\n          <span class=\"gk-eyebrow\">{{text-13}}</span>\n          <h3>{{sub-heading-7}}</h3>\n          <p>{{paragraph-7}}</p>\n          <span class=\"gk-btn\">{{text-14}}</span>\n        </div>\n      </a>\n"
 }
]
const ADDS: Add[] = [
 {
  "slug": "index",
  "key": "index-04-know-us",
  "field": "link-address-7",
  "kind": "href",
  "label": "Link address",
  "value": "/offers"
 },
 {
  "slug": "index",
  "key": "index-04-know-us",
  "field": "image-7",
  "kind": "image",
  "label": "Image",
  "value": "/images/img-0f78085cc7.webp"
 },
 {
  "slug": "index",
  "key": "index-04-know-us",
  "field": "image-description-alt-text-7",
  "kind": "alt",
  "label": "Image description (alt text)",
  "value": ""
 },
 {
  "slug": "index",
  "key": "index-04-know-us",
  "field": "text-13",
  "kind": "richtext",
  "label": "Text",
  "value": "Offers"
 },
 {
  "slug": "index",
  "key": "index-04-know-us",
  "field": "sub-heading-7",
  "kind": "richtext",
  "label": "Sub heading",
  "value": "Current <em>Offers</em>"
 },
 {
  "slug": "index",
  "key": "index-04-know-us",
  "field": "paragraph-7",
  "kind": "richtext",
  "label": "Paragraph",
  "value": "Our current offers, each with its price and terms."
 },
 {
  "slug": "index",
  "key": "index-04-know-us",
  "field": "text-14",
  "kind": "richtext",
  "label": "Text",
  "value": "See Our Offers <span class=\"btn-arrow\">&rarr;</span>"
 }
]
// the structured data is kept as JSON text inside JSON, so these are escaped as the database holds them
const SCHEMA: Schema[] = [
 {
  "slug": "faq",
  "old": "no-gap with a participating health fund rebating $199 or more, or a flat $199 without cover. A $50 booking deposit applies and comes off the visit</span>.",
  "new": "no-gap if your health fund rebates $199 or more, or a flat $199 without cover</span><span class=\\\\\\\"offer offer-deposit\\\\\\\">. A $50 booking deposit applies and comes off the visit</span>."
 },
 {
  "slug": "faq",
  "old": "For new patients only; a $50 booking deposit applies and comes off the cost of your visit.",
  "new": "For new patients only.<span class=\\\\\\\"offer offer-deposit\\\\\\\"> A $50 booking deposit applies and comes off the cost of your visit.</span>"
 },
 {
  "slug": "faq",
  "old": "and fluoride. A $50 booking deposit applies and comes off the visit. Full terms on our offers page.",
  "new": "and fluoride.<span class=\\\\\\\"offer offer-deposit\\\\\\\"> A $50 booking deposit applies and comes off the visit.</span> Full terms on our offers page."
 },
 {
  "slug": "faq",
  "old": "\\\"offer\\\": \\\"newPatient+seniors\\\"",
  "new": "\\\"offer\\\": \\\"newPatient+seniors+combining\\\""
 },
 {
  "slug": "faq",
  "old": "{\\\"@type\\\": \\\"Question\\\", \\\"name\\\": \\\"Why is there a $50 deposit on the new-patient offer?\\\"",
  "new": "{\\\"@type\\\": \\\"Question\\\", \\\"offer\\\": \\\"deposit\\\", \\\"name\\\": \\\"Why is there a $50 deposit on the new-patient offer?\\\""
 }
]

type Db = MigrateUpArgs['db']
const countOf = (r: unknown) => (r as { rowCount?: number })?.rowCount ?? 0

async function field(db: Db, f: Field, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "pages_sections_content" AS c SET "text" = ${to}
    FROM "pages_sections" AS s, "pages" AS p
    WHERE c."_parent_id" = s."id" AND s."_parent_id" = p."id" AND p."page_slug" = ${f.slug} AND s."key" = ${f.key}
      AND c."field_id" = ${f.field} AND coalesce(c."text", '') = ${from}`))
}
// up only where the new markup is not there yet, down only where it is (the Offers box layout
// contains the old one, so the check is on the new markup)
async function layout(db: Db, l: Layout, dir: 'up' | 'down') {
  const [from, to] = dir === 'up' ? [l.old, l.new] : [l.new, l.old]
  const where = dir === 'up' ? sql`position(${l.new} in s."template") = 0` : sql`position(${l.new} in s."template") > 0`
  return countOf(await db.execute(sql`
    UPDATE "pages_sections" AS s SET "template" = replace(s."template", ${from}, ${to})
    FROM "pages" AS p
    WHERE s."_parent_id" = p."id" AND p."page_slug" = ${l.slug} AND s."key" = ${l.key}
      AND position(${from} in s."template") > 0 AND ${where}`))
}
async function add(db: Db, a: Add, needs: string) {
  const text = a.kind === 'href' || a.kind === 'image' ? null : a.value
  const link = a.kind === 'href' ? a.value : null
  const builtIn = a.kind === 'image' ? a.value : null
  return countOf(await db.execute(sql`
    INSERT INTO "pages_sections_content" ("_order", "_parent_id", "id", "field_id", "kind", "label", "text", "link", "built_in")
    SELECT coalesce((SELECT max(f."_order") FROM "pages_sections_content" AS f WHERE f."_parent_id" = s."id"), 0) + 1,
           s."id", substr(md5(random()::text || clock_timestamp()::text || s."id" || ${a.field}), 1, 24),
           ${a.field}, ${a.kind}, ${a.label}, ${text}, ${link}, ${builtIn}
    FROM "pages_sections" AS s JOIN "pages" AS p ON s."_parent_id" = p."id"
    WHERE p."page_slug" = ${a.slug} AND s."key" = ${a.key} AND position(${needs} in s."template") > 0
      AND NOT EXISTS (SELECT 1 FROM "pages_sections_content" AS f WHERE f."_parent_id" = s."id" AND f."field_id" = ${a.field})`))
}
async function schema(db: Db, s: Schema, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "pages" SET "json_ld" = replace("json_ld", ${from}, ${to})
    WHERE "page_slug" = ${s.slug} AND position(${from} in coalesce("json_ld", '')) > 0 AND position(${to} in coalesce("json_ld", '')) = 0`))
}

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  let words = 0, layouts = 0, adds = 0, ld = 0
  for (const f of FIELDS) words += await field(db, f, f.old, f.new)
  for (const l of LAYOUTS) layouts += await layout(db, l, 'up')
  for (const a of ADDS) {
    const l = LAYOUTS.find((x) => x.slug === a.slug && x.key === a.key)
    adds += await add(db, a, l ? l.new : '')
  }
  for (const s of SCHEMA) ld += await schema(db, s, s.old, s.new)
  payload.logger.info(
    `v2.12.0: offers and the Offers box placed (${words} of ${FIELDS.length} wording changes, ${layouts} layouts, ${adds} new fields, ${ld} structured data; `
      + 'fewer means already there or changed in the dashboard).',
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const s of SCHEMA) await schema(db, s, s.new, s.old)
  for (const a of ADDS) {
    await db.execute(sql`
      DELETE FROM "pages_sections_content" AS c USING "pages_sections" AS s, "pages" AS p
      WHERE c."_parent_id" = s."id" AND s."_parent_id" = p."id" AND p."page_slug" = ${a.slug} AND s."key" = ${a.key}
        AND c."field_id" = ${a.field}`)
  }
  for (const l of LAYOUTS) await layout(db, l, 'down')
  // in reverse, as two changes can follow each other in the same piece of wording
  for (const f of [...FIELDS].reverse()) await field(db, f, f.new, f.old)
}
