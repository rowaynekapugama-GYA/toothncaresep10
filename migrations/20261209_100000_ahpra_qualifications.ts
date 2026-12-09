import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v2.12.4 (9 December 2026): AHPRA registration numbers and qualifications (Christine's emails of
 * 9 Dec 2026, and Nish's clinician bios of 20 Nov 2026).
 *
 * The numbers themselves are in src/team.config.ts, not in the dashboard. This migration makes the
 * matching wording changes in the dashboard:
 *
 *   - The AHPRA line moves from the end of the bio to under the name on the Our Team cards and the
 *     homepage slides of Dr Nish, Dr Nav and Zoe, where Dr Rav's and Dr Dimple's already are. Each
 *     section's layout changes only if all three bios in it are still as v2.12.3 left them, so the
 *     line can never show twice. If one was edited in the dashboard, the layout stays as it was and
 *     the other bios get their new words with the line kept at the end.
 *   - Dr Nav's card: his qualifications in the words of his bio (Fellowship with the Royal
 *     Australasian College of Dental Surgeons, Postgraduate Diploma in Aesthetic and Restorative
 *     Dentistry, Fellowship with the International Congress of Oral Implantologists).
 *   - Dr Nav's slide: the Royal Australasian College Fellowship back, held back since v2.12.2.
 *   - Zoe's card: her two degrees, university and years, in the words of her bio.
 *   - Dr Nav's profile: the same qualifications, no post-nominal letters.
 *   - Team (dashboard): the AHPRA registration number on Dr Nish's and Dr Nav's records, only if
 *     still empty, as Dr Rav's already is. The website takes the numbers from src/team.config.ts.
 *
 * Only a field that still says exactly what v2.12.3 left is changed. Anything else is left alone and
 * named in the log. A second run changes nothing. On an empty database nothing matches. Undo puts
 * v2.12.3 back, again only where the field still says what this migration wrote.
 */
type FieldMove = { field: string; who: string; old: string; new: string; keep: string }
type Move = { slug: string; key: string; who: string; template: { old: string; new: string }; fields: FieldMove[] }
type Field = { slug: string; key: string; field: string; who: string; old: string; new: string }
const DATA: { moves: Move[]; fields: Field[] } = {
 "moves": [
  {
   "slug": "our-team",
   "key": "our-team-03-small-team-familiar-faces",
   "who": "Our Team cards",
   "template": {
    "old": "<div class=\"wrap\"><div class=\"sec-head rv\"><span class=\"eyebrow\">{{small-label-above-the-heading-1}}</span><h2>{{heading-1}}</h2></div><p class=\"lead rv\" style=\"margin-top:18px\">{{intro-paragraph-1}}</p><div class=\"team-grid\"><a class=\"tcard rv\" href=\"{{link-address-1}}\"><div class=\"tcard-photo\"><img src=\"{{image-1}}\" alt=\"{{image-description-alt-text-1}}\" width=\"800\" height=\"600\" loading=\"lazy\"></div><div class=\"tcard-body\"><span class=\"tcard-role\">{{text-1}}</span><h3>{{sub-heading-1}}</h3><p>{{paragraph-1}}</p><em>{{link-label-1}}</em></div></a><a class=\"tcard rv\" href=\"{{link-address-2}}\"><div class=\"tcard-photo\"><img src=\"{{image-2}}\" alt=\"{{image-description-alt-text-2}}\" width=\"800\" height=\"600\" loading=\"lazy\"></div><div class=\"tcard-body\"><span class=\"tcard-role\">{{text-2}}</span><h3>{{sub-heading-2}}</h3><p>{{paragraph-2}}</p><em>{{link-label-2}}</em></div></a><div class=\"tcard rv\"><div class=\"tcard-photo tcard-ph no-tint\"><span class=\"tcard-fallback\" aria-hidden=\"true\">R</span><img src=\"{{image-4}}\" alt=\"{{image-description-alt-text-4}}\" width=\"800\" height=\"600\" loading=\"lazy\"></div><div class=\"tcard-body\"><span class=\"tcard-role\">{{text-4}}</span><h3>{{sub-heading-4}}</h3>{{site:ravAhpra}}<p data-hide-empty>{{paragraph-4}}</p>{{site:ravProfileLink}}</div></div>{{site:dimpleCard}}<a class=\"tcard rv\" href=\"{{link-address-3}}\"><div class=\"tcard-photo\"><img src=\"{{image-3}}\" alt=\"{{image-description-alt-text-3}}\" width=\"800\" height=\"600\" loading=\"lazy\"></div><div class=\"tcard-body\"><span class=\"tcard-role\">{{text-3}}</span><h3>{{sub-heading-3}}</h3><p>{{paragraph-3}}</p><em>{{link-label-3}}</em></div></a></div></div>",
    "new": "<div class=\"wrap\"><div class=\"sec-head rv\"><span class=\"eyebrow\">{{small-label-above-the-heading-1}}</span><h2>{{heading-1}}</h2></div><p class=\"lead rv\" style=\"margin-top:18px\">{{intro-paragraph-1}}</p><div class=\"team-grid\"><a class=\"tcard rv\" href=\"{{link-address-1}}\"><div class=\"tcard-photo\"><img src=\"{{image-1}}\" alt=\"{{image-description-alt-text-1}}\" width=\"800\" height=\"600\" loading=\"lazy\"></div><div class=\"tcard-body\"><span class=\"tcard-role\">{{text-1}}</span><h3>{{sub-heading-1}}</h3>{{site:nishAhpra}}<p>{{paragraph-1}}</p><em>{{link-label-1}}</em></div></a><a class=\"tcard rv\" href=\"{{link-address-2}}\"><div class=\"tcard-photo\"><img src=\"{{image-2}}\" alt=\"{{image-description-alt-text-2}}\" width=\"800\" height=\"600\" loading=\"lazy\"></div><div class=\"tcard-body\"><span class=\"tcard-role\">{{text-2}}</span><h3>{{sub-heading-2}}</h3>{{site:navAhpra}}<p>{{paragraph-2}}</p><em>{{link-label-2}}</em></div></a><div class=\"tcard rv\"><div class=\"tcard-photo tcard-ph no-tint\"><span class=\"tcard-fallback\" aria-hidden=\"true\">R</span><img src=\"{{image-4}}\" alt=\"{{image-description-alt-text-4}}\" width=\"800\" height=\"600\" loading=\"lazy\"></div><div class=\"tcard-body\"><span class=\"tcard-role\">{{text-4}}</span><h3>{{sub-heading-4}}</h3>{{site:ravAhpra}}<p data-hide-empty>{{paragraph-4}}</p>{{site:ravProfileLink}}</div></div>{{site:dimpleCard}}<a class=\"tcard rv\" href=\"{{link-address-3}}\"><div class=\"tcard-photo\"><img src=\"{{image-3}}\" alt=\"{{image-description-alt-text-3}}\" width=\"800\" height=\"600\" loading=\"lazy\"></div><div class=\"tcard-body\"><span class=\"tcard-role\">{{text-3}}</span><h3>{{sub-heading-3}}</h3>{{site:zoeAhpra}}<p>{{paragraph-3}}</p><em>{{link-label-3}}</em></div></a></div></div>"
   },
   "fields": [
    {
     "field": "paragraph-1",
     "who": "Dr Nish",
     "old": "Dr Nish founded Tooth n Care and has more than 20 years of experience in dentistry. He has worked across Newcastle and the Hunter since moving to Australia in 2008. His clinical interests include cosmetic dentistry, veneers, wisdom teeth surgery, complex extractions and full-mouth rehabilitation. Outside the clinic, he enjoys cricket and travelling.{{site:nishAhpra}}",
     "new": "Dr Nish founded Tooth n Care and has more than 20 years of experience in dentistry. He has worked across Newcastle and the Hunter since moving to Australia in 2008. His clinical interests include cosmetic dentistry, veneers, wisdom teeth surgery, complex extractions and full-mouth rehabilitation. Outside the clinic, he enjoys cricket and travelling.",
     "keep": "Dr Nish founded Tooth n Care and has more than 20 years of experience in dentistry. He has worked across Newcastle and the Hunter since moving to Australia in 2008. His clinical interests include cosmetic dentistry, veneers, wisdom teeth surgery, complex extractions and full-mouth rehabilitation. Outside the clinic, he enjoys cricket and travelling.{{site:nishAhpra}}"
    },
    {
     "field": "paragraph-2",
     "who": "Dr Nav",
     "old": "Dr Nav has worked across Newcastle and the Hunter since 2017. He graduated from Charles Sturt University and has clinical interests in dental implants, full-mouth rehabilitation, cosmetic dentistry and clear aligners.{{site:navAhpra}}",
     "new": "Dr Nav has worked across Newcastle and the Hunter since 2017. A graduate of Charles Sturt University, he holds a Fellowship with the Royal Australasian College of Dental Surgeons, a Postgraduate Diploma in Aesthetic and Restorative Dentistry, and a Fellowship with the International Congress of Oral Implantologists. His clinical interests include dental implants, full-mouth rehabilitation, cosmetic dentistry and clear aligners.",
     "keep": "Dr Nav has worked across Newcastle and the Hunter since 2017. A graduate of Charles Sturt University, he holds a Fellowship with the Royal Australasian College of Dental Surgeons, a Postgraduate Diploma in Aesthetic and Restorative Dentistry, and a Fellowship with the International Congress of Oral Implantologists. His clinical interests include dental implants, full-mouth rehabilitation, cosmetic dentistry and clear aligners.{{site:navAhpra}}"
    },
    {
     "field": "paragraph-3",
     "who": "Zoe",
     "old": "Zoe&rsquo;s interests include preventive care, children&rsquo;s dentistry, gum health and patient education.{{site:zoeAhpra}}",
     "new": "Zoe graduated from the University of Newcastle with a Bachelor of Oral Health in 2016, followed by a Bachelor of Oral Health Therapy in 2019. Her interests include preventive care, children&rsquo;s dentistry, gum health and patient education.",
     "keep": "Zoe graduated from the University of Newcastle with a Bachelor of Oral Health in 2016, followed by a Bachelor of Oral Health Therapy in 2019. Her interests include preventive care, children&rsquo;s dentistry, gum health and patient education.{{site:zoeAhpra}}"
    }
   ]
  },
  {
   "slug": "index",
   "key": "index-06-team",
   "who": "homepage team slider",
   "template": {
    "old": "\n  <div class=\"wrap tm-head-row rv\">\n    <div class=\"sec-head\">\n      <span class=\"eyebrow\">{{small-label-above-the-heading-1}}</span>\n      <h2>{{heading-1}}</h2>\n    </div>\n  </div>\n  <div class=\"tm-slider rv\">\n    <div class=\"tm-track\" id=\"tmTrack\" role=\"group\" aria-label=\"Our team\">\n      <div class=\"tm-slide\">\n        <div class=\"tm-photo\">\n          <img src=\"{{image-1}}\" alt=\"{{image-description-alt-text-1}}\" loading=\"lazy\">\n          <span class=\"tm-fallback\">{{text-1}}</span>\n        </div>\n        <div class=\"tm-copy\">\n          <span class=\"tm-num\">{{text-2}}</span>\n          <span class=\"tm-role\">{{text-3}}</span>\n          <h3 class=\"tm-name\">{{sub-heading-1}}</h3>\n          <p class=\"tm-bio\">{{paragraph-1}}</p>\n          <div class=\"tm-pills\"><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 21l-3-3L13.5 7.5l3 3L6 21Z\"/><path d=\"M13.5 7.5 16.5 4.5\"/><circle cx=\"18.5\" cy=\"16.5\" r=\"2.3\"/></svg>Cricket Junkie</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20s-7-4.4-9-8.5C1.7 8.8 3.6 6 6.5 6c2 0 3.5 1.2 4.3 2.5.2.4.4.4.6 0C12.2 7.2 13.7 6 15.7 6c2.9 0 4.8 2.8 3.5 5.5-2 4.1-9 8.5-9 8.5Z\" transform=\"translate(0 -1)\"/></svg>Family Time</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 10h.01M15 10h.01M8.3 14c1 1.3 2.3 2 3.7 2s2.7-.7 3.7-2\"/></svg>Great Sense of Humour</span></div>\n          <div class=\"tm-btns\">\n            <a class=\"btn btn-ghost\" href=\"{{button-link-1}}\">{{button-text-1}}</a>\n            <a class=\"btn btn-primary\" href=\"{{button-link-2}}\">{{button-text-2}}</a>\n          </div>\n        </div>\n      </div>\n      <div class=\"tm-slide\">\n        <div class=\"tm-photo\">\n          <img src=\"{{image-2}}\" alt=\"{{image-description-alt-text-2}}\" loading=\"lazy\">\n          <span class=\"tm-fallback\">{{text-4}}</span>\n        </div>\n        <div class=\"tm-copy\">\n          <span class=\"tm-num\">{{text-5}}</span>\n          <span class=\"tm-role\">{{text-6}}</span>\n          <h3 class=\"tm-name\">{{sub-heading-2}}</h3>\n          <p class=\"tm-bio\">{{paragraph-2}}</p>\n          <div class=\"tm-pills\"><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 6.2C10 4.8 7 4.7 4 5.6V19c3-.9 6-.8 8 .6 2-1.4 5-1.5 8-.6V5.6c-3-.9-6-.8-8 .6Z\"/><path d=\"M12 6.2v13.4\"/></svg>Avid Reader</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"10\" cy=\"13\" r=\"6\"/><path d=\"M16.2 11.5 22 10M9 5V3.5M12.5 5.5l.8-1.6M5.5 5.5l-.8-1.6\"/></svg>Exotic Cooking</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"8\" width=\"19\" height=\"9.5\" rx=\"4.7\"/><path d=\"M7.5 11.2v3M6 12.7h3M15.6 11.6h.01M18.2 13.6h.01\"/></svg>Video Games</span></div>\n          <div class=\"tm-btns\">\n            <a class=\"btn btn-ghost\" href=\"{{button-link-3}}\">{{button-text-3}}</a>\n            <a class=\"btn btn-primary\" href=\"{{button-link-4}}\">{{button-text-4}}</a>\n          </div>\n        </div>\n      </div>\n      <div class=\"tm-slide\">\n        <div class=\"tm-photo\">\n          <img src=\"{{image-4}}\" alt=\"{{image-description-alt-text-4}}\" loading=\"lazy\">\n          <span class=\"tm-fallback\">{{text-11}}</span>\n        </div>\n        <div class=\"tm-copy\">\n          <span class=\"tm-num\">{{text-12}}</span>\n          <span class=\"tm-role\">{{text-13}}</span>\n          <h3 class=\"tm-name\">{{sub-heading-4}}</h3>{{site:ravAhpra}}<p class=\"tm-bio\" data-hide-empty>{{paragraph-5}}</p>\n          <div class=\"tm-btns\">{{site:ravSlideProfile}}\n            <a class=\"btn btn-primary\" href=\"{{button-link-7}}\">{{button-text-7}}</a>\n          </div>\n        </div>\n      </div>\n      {{site:dimpleSlide}}\n      <div class=\"tm-slide\">\n        <div class=\"tm-photo\">\n          <img src=\"{{image-3}}\" alt=\"{{image-description-alt-text-3}}\" loading=\"lazy\">\n          <span class=\"tm-fallback\">{{text-7}}</span>\n        </div>\n        <div class=\"tm-copy\">\n          <span class=\"tm-num\">{{text-8}}</span>\n          <span class=\"tm-role\">{{text-9}}</span>\n          <h3 class=\"tm-name\">{{sub-heading-3}}</h3>\n          <p class=\"tm-bio\">{{paragraph-3}}</p>\n          <div class=\"tm-pills\"><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21 3 3 10.8l6.2 2L11 19l3-4.5L21 3Z\"/><path d=\"M9.2 12.8 21 3\"/></svg>Travel</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18\"/></svg>Meeting New People</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4.2\"/><path d=\"M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4\"/></svg>Fun &amp; Cheerful</span></div>\n          <div class=\"tm-btns\">\n            <a class=\"btn btn-ghost\" href=\"{{button-link-5}}\">{{button-text-5}}</a>\n            <a class=\"btn btn-primary\" href=\"{{button-link-6}}\">{{button-text-6}}</a>\n          </div>\n        </div>\n      </div>\n    </div>\n    <div class=\"tm-nav\">\n      <button class=\"tm-arrow\" type=\"button\" data-tm=\"prev\" aria-label=\"Previous team member\">{{button-text-9}}</button>\n      <button class=\"tm-arrow\" type=\"button\" data-tm=\"next\" aria-label=\"Next team member\">{{button-text-10}}</button>\n    </div>\n    <div class=\"tm-dots\" id=\"tmDots\"></div>\n  </div>\n",
    "new": "\n  <div class=\"wrap tm-head-row rv\">\n    <div class=\"sec-head\">\n      <span class=\"eyebrow\">{{small-label-above-the-heading-1}}</span>\n      <h2>{{heading-1}}</h2>\n    </div>\n  </div>\n  <div class=\"tm-slider rv\">\n    <div class=\"tm-track\" id=\"tmTrack\" role=\"group\" aria-label=\"Our team\">\n      <div class=\"tm-slide\">\n        <div class=\"tm-photo\">\n          <img src=\"{{image-1}}\" alt=\"{{image-description-alt-text-1}}\" loading=\"lazy\">\n          <span class=\"tm-fallback\">{{text-1}}</span>\n        </div>\n        <div class=\"tm-copy\">\n          <span class=\"tm-num\">{{text-2}}</span>\n          <span class=\"tm-role\">{{text-3}}</span>\n          <h3 class=\"tm-name\">{{sub-heading-1}}</h3>{{site:nishAhpra}}\n          <p class=\"tm-bio\">{{paragraph-1}}</p>\n          <div class=\"tm-pills\"><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 21l-3-3L13.5 7.5l3 3L6 21Z\"/><path d=\"M13.5 7.5 16.5 4.5\"/><circle cx=\"18.5\" cy=\"16.5\" r=\"2.3\"/></svg>Cricket Junkie</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20s-7-4.4-9-8.5C1.7 8.8 3.6 6 6.5 6c2 0 3.5 1.2 4.3 2.5.2.4.4.4.6 0C12.2 7.2 13.7 6 15.7 6c2.9 0 4.8 2.8 3.5 5.5-2 4.1-9 8.5-9 8.5Z\" transform=\"translate(0 -1)\"/></svg>Family Time</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 10h.01M15 10h.01M8.3 14c1 1.3 2.3 2 3.7 2s2.7-.7 3.7-2\"/></svg>Great Sense of Humour</span></div>\n          <div class=\"tm-btns\">\n            <a class=\"btn btn-ghost\" href=\"{{button-link-1}}\">{{button-text-1}}</a>\n            <a class=\"btn btn-primary\" href=\"{{button-link-2}}\">{{button-text-2}}</a>\n          </div>\n        </div>\n      </div>\n      <div class=\"tm-slide\">\n        <div class=\"tm-photo\">\n          <img src=\"{{image-2}}\" alt=\"{{image-description-alt-text-2}}\" loading=\"lazy\">\n          <span class=\"tm-fallback\">{{text-4}}</span>\n        </div>\n        <div class=\"tm-copy\">\n          <span class=\"tm-num\">{{text-5}}</span>\n          <span class=\"tm-role\">{{text-6}}</span>\n          <h3 class=\"tm-name\">{{sub-heading-2}}</h3>{{site:navAhpra}}\n          <p class=\"tm-bio\">{{paragraph-2}}</p>\n          <div class=\"tm-pills\"><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 6.2C10 4.8 7 4.7 4 5.6V19c3-.9 6-.8 8 .6 2-1.4 5-1.5 8-.6V5.6c-3-.9-6-.8-8 .6Z\"/><path d=\"M12 6.2v13.4\"/></svg>Avid Reader</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"10\" cy=\"13\" r=\"6\"/><path d=\"M16.2 11.5 22 10M9 5V3.5M12.5 5.5l.8-1.6M5.5 5.5l-.8-1.6\"/></svg>Exotic Cooking</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"8\" width=\"19\" height=\"9.5\" rx=\"4.7\"/><path d=\"M7.5 11.2v3M6 12.7h3M15.6 11.6h.01M18.2 13.6h.01\"/></svg>Video Games</span></div>\n          <div class=\"tm-btns\">\n            <a class=\"btn btn-ghost\" href=\"{{button-link-3}}\">{{button-text-3}}</a>\n            <a class=\"btn btn-primary\" href=\"{{button-link-4}}\">{{button-text-4}}</a>\n          </div>\n        </div>\n      </div>\n      <div class=\"tm-slide\">\n        <div class=\"tm-photo\">\n          <img src=\"{{image-4}}\" alt=\"{{image-description-alt-text-4}}\" loading=\"lazy\">\n          <span class=\"tm-fallback\">{{text-11}}</span>\n        </div>\n        <div class=\"tm-copy\">\n          <span class=\"tm-num\">{{text-12}}</span>\n          <span class=\"tm-role\">{{text-13}}</span>\n          <h3 class=\"tm-name\">{{sub-heading-4}}</h3>{{site:ravAhpra}}<p class=\"tm-bio\" data-hide-empty>{{paragraph-5}}</p>\n          <div class=\"tm-btns\">{{site:ravSlideProfile}}\n            <a class=\"btn btn-primary\" href=\"{{button-link-7}}\">{{button-text-7}}</a>\n          </div>\n        </div>\n      </div>\n      {{site:dimpleSlide}}\n      <div class=\"tm-slide\">\n        <div class=\"tm-photo\">\n          <img src=\"{{image-3}}\" alt=\"{{image-description-alt-text-3}}\" loading=\"lazy\">\n          <span class=\"tm-fallback\">{{text-7}}</span>\n        </div>\n        <div class=\"tm-copy\">\n          <span class=\"tm-num\">{{text-8}}</span>\n          <span class=\"tm-role\">{{text-9}}</span>\n          <h3 class=\"tm-name\">{{sub-heading-3}}</h3>{{site:zoeAhpra}}\n          <p class=\"tm-bio\">{{paragraph-3}}</p>\n          <div class=\"tm-pills\"><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21 3 3 10.8l6.2 2L11 19l3-4.5L21 3Z\"/><path d=\"M9.2 12.8 21 3\"/></svg>Travel</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18\"/></svg>Meeting New People</span><span class=\"pill\"><svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4.2\"/><path d=\"M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4\"/></svg>Fun &amp; Cheerful</span></div>\n          <div class=\"tm-btns\">\n            <a class=\"btn btn-ghost\" href=\"{{button-link-5}}\">{{button-text-5}}</a>\n            <a class=\"btn btn-primary\" href=\"{{button-link-6}}\">{{button-text-6}}</a>\n          </div>\n        </div>\n      </div>\n    </div>\n    <div class=\"tm-nav\">\n      <button class=\"tm-arrow\" type=\"button\" data-tm=\"prev\" aria-label=\"Previous team member\">{{button-text-9}}</button>\n      <button class=\"tm-arrow\" type=\"button\" data-tm=\"next\" aria-label=\"Next team member\">{{button-text-10}}</button>\n    </div>\n    <div class=\"tm-dots\" id=\"tmDots\"></div>\n  </div>\n"
   },
   "fields": [
    {
     "field": "paragraph-1",
     "who": "Dr Nish",
     "old": "More than 20 years in dentistry, with a special interest in cosmetic dentistry, veneers, wisdom teeth surgery, complex extractions and full-mouth rehabilitation - and an easy sense of humour that settles even nervous patients.{{site:nishAhpra}}",
     "new": "More than 20 years in dentistry, with a special interest in cosmetic dentistry, veneers, wisdom teeth surgery, complex extractions and full-mouth rehabilitation - and an easy sense of humour that settles even nervous patients.",
     "keep": "More than 20 years in dentistry, with a special interest in cosmetic dentistry, veneers, wisdom teeth surgery, complex extractions and full-mouth rehabilitation - and an easy sense of humour that settles even nervous patients.{{site:nishAhpra}}"
    },
    {
     "field": "paragraph-2",
     "who": "Dr Nav",
     "old": "Calm, unhurried and happiest with the tricky cases other people find daunting.{{site:navAhpra}}",
     "new": "Holds a Fellowship with the Royal Australasian College of Dental Surgeons. Calm, unhurried and happiest with the tricky cases other people find daunting.",
     "keep": "Holds a Fellowship with the Royal Australasian College of Dental Surgeons. Calm, unhurried and happiest with the tricky cases other people find daunting.{{site:navAhpra}}"
    },
    {
     "field": "paragraph-3",
     "who": "Zoe",
     "old": "Preventative and general care for every age, gentle with children and grown-ups alike, and never in a rush to explain things properly.{{site:zoeAhpra}}",
     "new": "Preventative and general care for every age, gentle with children and grown-ups alike, and never in a rush to explain things properly.",
     "keep": "Preventative and general care for every age, gentle with children and grown-ups alike, and never in a rush to explain things properly.{{site:zoeAhpra}}"
    }
   ]
  }
 ],
 "fields": [
  {
   "slug": "dr-navneet-karan",
   "key": "dr-navneet-karan-03-general-dentist-and-a-fellow-of-th",
   "field": "paragraph-2",
   "who": "Dr Nav profile, second paragraph",
   "old": "In 2021 he was admitted as a Fellow of the Royal Australasian College of Dental Surgeons - a postgraduate qualification recognising skill in managing complex cases. He remains a general dentist rather than a registered specialist, and he&rsquo;ll refer on when a case genuinely needs one.",
   "new": "In 2021 he was admitted to Fellowship with the Royal Australasian College of Dental Surgeons. He also holds a Postgraduate Diploma in Aesthetic and Restorative Dentistry and a Fellowship with the International Congress of Oral Implantologists. He remains a general dentist rather than a registered specialist, and he&rsquo;ll refer on when a case genuinely needs one."
  },
  {
   "slug": "dr-navneet-karan",
   "key": "dr-navneet-karan-03-general-dentist-and-a-fellow-of-th",
   "field": "text-3",
   "who": "Dr Nav profile, qualifications list (3)",
   "old": "Fellow of the Royal Australasian College of Dental Surgeons (FRACDS)",
   "new": "Fellowship with the Royal Australasian College of Dental Surgeons"
  },
  {
   "slug": "dr-navneet-karan",
   "key": "dr-navneet-karan-03-general-dentist-and-a-fellow-of-th",
   "field": "text-4",
   "who": "Dr Nav profile, qualifications list (4)",
   "old": "Practising in Newcastle and the Hunter since 2017",
   "new": "Postgraduate Diploma in Aesthetic and Restorative Dentistry"
  },
  {
   "slug": "dr-navneet-karan",
   "key": "dr-navneet-karan-03-general-dentist-and-a-fellow-of-th",
   "field": "text-5",
   "who": "Dr Nav profile, qualifications list (5)",
   "old": "Enjoys full-mouth rehabilitation and complex treatment planning",
   "new": "Fellowship with the International Congress of Oral Implantologists"
  }
 ]
}

type Db = MigrateUpArgs['db']
const countOf = (r: unknown) => (r as { rowCount?: number })?.rowCount ?? 0
const rowsOf = (r: unknown) => ((r as { rows?: Record<string, unknown>[] })?.rows ?? []) as Record<string, unknown>[]

async function setField(db: Db, slug: string, key: string, field: string, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "pages_sections_content" AS c SET "text" = ${to}
    FROM "pages_sections" AS s, "pages" AS p
    WHERE c."_parent_id" = s."id" AND s."_parent_id" = p."id" AND p."page_slug" = ${slug} AND s."key" = ${key}
      AND c."field_id" = ${field} AND coalesce(c."text", '') = ${from}`))
}
async function getField(db: Db, slug: string, key: string, field: string): Promise<string | null> {
  const row = rowsOf(await db.execute(sql`
    SELECT c."text" AS "text" FROM "pages_sections_content" AS c
    JOIN "pages_sections" AS s ON c."_parent_id" = s."id" JOIN "pages" AS p ON s."_parent_id" = p."id"
    WHERE p."page_slug" = ${slug} AND s."key" = ${key} AND c."field_id" = ${field} LIMIT 1`))[0]
  return row ? String(row.text ?? '') : null
}
async function setTemplate(db: Db, slug: string, key: string, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "pages_sections" AS s SET "template" = ${to}
    FROM "pages" AS p
    WHERE s."_parent_id" = p."id" AND p."page_slug" = ${slug} AND s."key" = ${key} AND s."template" = ${from}`))
}

const REGISTRATIONS = [
  { name: 'Dr Nisheeth Agrawal', who: 'Dr Nish', number: 'DEN0001323856' },
  { name: 'Dr Navneet Karan', who: 'Dr Nav', number: 'DEN0002060557' },
]
async function setRegistration(db: Db, name: string, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "team" SET "registration" = ${to} WHERE "name" = ${name} AND coalesce("registration", '') = ${from}`))
}

async function getTemplate(db: Db, slug: string, key: string): Promise<string | null> {
  const row = rowsOf(await db.execute(sql`
    SELECT s."template" AS "template" FROM "pages_sections" AS s JOIN "pages" AS p ON s."_parent_id" = p."id"
    WHERE p."page_slug" = ${slug} AND s."key" = ${key} LIMIT 1`))[0]
  return row ? String(row.template ?? '') : null
}
/** true when every change below is already in place (a second run). */
async function alreadyDone(db: Db): Promise<boolean> {
  for (const m of DATA.moves) {
    if ((await getTemplate(db, m.slug, m.key)) !== m.template.new) return false
    for (const f of m.fields) if ((await getField(db, m.slug, m.key, f.field)) !== f.new) return false
  }
  for (const f of DATA.fields) if ((await getField(db, f.slug, f.key, f.field)) !== f.new) return false
  for (const r of REGISTRATIONS) {
    const row = rowsOf(await db.execute(sql`SELECT "registration" FROM "team" WHERE "name" = ${r.name} LIMIT 1`))[0]
    if (!row || row.registration !== r.number) return false
  }
  return true
}

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  if (await alreadyDone(db)) {
    payload.logger.info('v2.12.4: AHPRA lines and qualifications already on v2.12.4. Nothing to do.')
    return
  }
  const done: string[] = []
  const left: string[] = []
  for (const m of DATA.moves) {
    const now = await Promise.all(m.fields.map((f) => getField(db, m.slug, m.key, f.field)))
    const allAsBefore = m.fields.every((f, i) => now[i] === f.old)
    const moved = allAsBefore && (await setTemplate(db, m.slug, m.key, m.template.old, m.template.new)) > 0
    for (const f of m.fields) {
      const changed = f.old === (moved ? f.new : f.keep) ? 0 : await setField(db, m.slug, m.key, f.field, f.old, moved ? f.new : f.keep)
      if (changed) done.push(`${m.who}: ${f.who}`)
      else if (f.old !== f.keep) left.push(`${m.who}: ${f.who}`)
    }
    if (moved) done.push(`${m.who}: AHPRA lines under the names`)
    else left.push(`${m.who}: AHPRA lines under the names (a bio or the layout was edited in the dashboard, or already done)`)
  }
  for (const f of DATA.fields) ((await setField(db, f.slug, f.key, f.field, f.old, f.new)) ? done : left).push(f.who)
  for (const r of REGISTRATIONS) {
    ((await setRegistration(db, r.name, '', r.number)) ? done : left).push(`Team: ${r.who}'s AHPRA number`)
  }
  payload.logger.info(
    `v2.12.4: AHPRA lines and qualifications (changed: ${done.length ? done.join('; ') : 'none'}. `
      + `Not changed: ${left.length ? `${left.join('; ')} (already done, or edited in the dashboard)` : 'none'}).`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const r of [...REGISTRATIONS].reverse()) await setRegistration(db, r.name, r.number, '')
  for (const f of [...DATA.fields].reverse()) await setField(db, f.slug, f.key, f.field, f.new, f.old)
  for (const m of [...DATA.moves].reverse()) {
    const back = (await setTemplate(db, m.slug, m.key, m.template.new, m.template.old)) > 0
    for (const f of [...m.fields].reverse()) {
      if (back) await setField(db, m.slug, m.key, f.field, f.new, f.old)
      // the layout was not changed: put back any bio that got its new words with the line kept at the end
      if (f.keep !== f.old) await setField(db, m.slug, m.key, f.field, f.keep, f.old)
    }
  }
}
