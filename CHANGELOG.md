# Changelog

All notable changes to the Tooth n Care website.

## [2.12.11] - 2026-12-18

A follow-up to Christine's email of 17 Dec 2026 (the homepage search opened a blank page on the live
domain), and three things that no longer fitted once the domain was pointed at the site. Code only: no
wording, design or photo is changed, and there is no content update to run. Update to the existing
repository, on top of v2.12.10 (`2b7b17f`), which had not been pushed: the two go up together.

What Christine saw is the search fault fixed in v2.12.10 (each result linked to `<page>.html`, which
answered "not found" with an empty white page). v2.12.11 makes sure no address can end on a blank page
again, whatever the cause.

### Fixed

- **The live domain still called itself staging.** `NEXT_PUBLIC_SERVER_URL` still holds the staging
  address, so on toothncare.com.au every canonical tag, robots.txt and all 55 sitemap entries named
  `toothncaresep10.vercel.app` (an address that tells Google not to index it). From this release a
  production deployment that has the practice's domain attached uses `https://www.toothncare.com.au`
  for all of them, whatever that variable says (`src/lib/urls.ts`, and the same rule in
  `scripts/check-after-build.mjs` and `src/payload.config.ts`). The build log prints a note when it does.
  Branch previews are unchanged: preview address, noindex, robots.txt closed.
- **Three items the practice has not approved yet were showing on the live domain** for the same reason
  (the site thought it was a preview): the Saturday deposit sentence (Fees & Payments, FAQ), the "Before
  and after photos: coming soon" panel (Envision Your Smile) and Dr Dimple's visiting line (Our Team).
  They are hidden on the live domain again, as designed, until each is switched on
  (docs/GO-LIVE.md, "The live domain, 18 Dec 2026"). They still show on branch previews.
- **No page can be blank.**
  - The not-found page now has its words in the HTML itself (heading, links to Home and Contact, the
    phone number). Before, an address the site did not know could answer with an empty page that only
    filled in once its scripts had run, and with nothing at all for the practice's own layout.
  - Any address that is not a real file of the site (a picture, a style sheet, robots.txt and so on)
    gets the practice's own 404 page: `/index.php`, `/home.asp`, `/anything.xyz`. In v2.12.10 only
    .html, .htm, .php, .asp and .aspx did.
  - New error screens (`error.tsx` for the website and for the dashboard, `global-error.tsx` for
    everything else): "This page didn't load properly", with Try again, Home, Contact and the phone
    number, instead of a white page if a page ever fails.
  - If a file of the site's code fails to load (a new release went live while the page was open, or a
    poor connection), the page reloads itself once. It never reloads twice within 30 seconds.
  - The sections of each page fade in as they scroll into view, which needs the site's own script. If
    that script has shown nothing after 2.5 seconds while a section is on screen (some in-app browsers),
    everything is shown without the fade. With scripts switched off, everything is visible from the start
    and every FAQ answer is open.
- **Homepage search with scripts switched off:** the 37 results are also written into the page as plain
  links, so a browser that runs no script still gets every result as an ordinary link. With scripts on,
  the results were already plain links (fixed to the right addresses in v2.12.10).
- **Enquiry form: a send only counts as sent when SMTP2GO says so.** A send now counts only when
  SMTP2GO answers 200 with `succeeded` at least 1 and `failed` 0. Before, `succeeded` above zero was
  enough and `failed` was not looked at, so a send that only part worked showed "Thank you". When a send
  fails, SMTP2GO's own error code and message are saved on the enquiry (Enquiries, open the row, and a
  new column in the CSV), one line goes to the Vercel log (the reason only: no key, nothing the visitor
  typed), and the visitor is asked to call 02 4933 4667. The enquiry is saved either way, as before.

### Added

- **Copies of enquiries (CC):** `MAIL_CC` in Vercel, and "Copied (CC)" under Site Settings > Who receives
  enquiries (GYA only). Site Settings first, then `MAIL_CC`, then the built in copy address
  (rowayne@gyaclients.com). An address that is in both lists is emailed once, as a main recipient, and
  capitals do not matter. Nothing changes until Rowayne's address is taken out of the main list: today
  both addresses are main recipients. One new, empty table (`site_settings_enquiry_cc`), added by a
  migration that changes nothing else.
- **`scripts/audit/check-addresses.sh`:** for a list of addresses (by default the ones search engines
  listed on 18 Dec 2026, the six results Christine saw, `/index.php` and a made-up address) it prints
  where each one lands as an iPhone, as the Facebook app and as a desktop browser, and marks any that
  end on a blank page. GET requests only.
- **`scripts/audit/check-staging.sh`:** on the live domain it now also checks the bare domain (it should
  redirect to www), fails if robots.txt names a vercel.app address, and checks that the search results
  are plain links in the page and that a made-up `.php` address gets the 404 page with its words in
  the HTML.
- **`npm run qa:enquiry`:** the rules for "sent" and for To and CC, checked on every `npm run qa`.

### For Rowayne (nothing here was changed by this release)

- Vercel: set `NEXT_PUBLIC_SERVER_URL` to `https://www.toothncare.com.au` when convenient (the site no
  longer depends on it), and set the bare domain to redirect to www under Domains.
- `toothncare.vercel.app`, the first static version of the site, is public, can be indexed, and shows
  the old $199 offer and the deposit wording. Worth taking down or protecting.
- Skew Protection, SMTP2GO and the SmileOX intake address: docs/GO-LIVE.md, "The live domain, 18 Dec 2026".

## [2.12.10] - 2026-12-14

The fixes from the final pre go-live audit of 14 Dec 2026 (every page at every width, every button and
link, SEO for the live domain, and the dashboard on a brand new database). One blocker and five smaller
faults, all in code, styles or structured data: no wording, offer, price or practitioner detail is
changed, and there is no content update to run. Update to the existing repository, on top of v2.12.9
(`83aa80b`).

### Fixed

- **Homepage search ("What brings you to us today?"): every result led to the 404 page.** The search list
  named its pages as files (`dental-implants.html`), a leftover from the first, static version of the
  site. Each result now goes to the page itself (`/dental-implants`). Fixed where the page is written
  (`src/lib/golive.ts`), so it holds whether the homepage comes from the repository or the dashboard.
  `npm run qa:golive` now fails if any search result is not a real page.
- **Addresses ending in .html or .htm:** a page asked for as a file (`/dental-implants.html`,
  `/index.html`) now goes to the page in one step (308). Any other address ending like a page file
  (.html, .htm, .php, .asp, .aspx) gets the practice's own 404 page; before, it got a blank white page.
  The 770 old addresses are untouched (their own redirects are answered first): 0 chains, 0 not found.
- **Suburb pages and Areas We Serve on tablets and small laptops:** the "Opening hours" box beside "The
  practice" ran off the right edge of the screen and was cut off, from 601 to about 800 px wide on every
  suburb page and up to 1100 px on Lorn and Bolwarra. Tablets (601 to 900 px) now show the two boxes one
  above the other, as phones do; from 901 to 1100 px they share the width and the long lines wrap.
  Phones and wider screens are unchanged (`public/styles/mobile-fixes.css`).
- **Enquiry form:** a form sent empty or half filled within three seconds of the page opening showed
  "Thank you" and sent nothing (the quiet spam trap answered before the form was checked). The form now
  makes the same checks in the browser first and shows its messages; the spam trap is unchanged.
- **Dashboard, a brand new database:** `payload migrate` stopped at `20261111_110000_team_roster_and_headings`
  on an empty database ("column photo_path does not exist"), so a first build against a new Neon branch
  would fail. On an empty database that step now only adds its two redirects and moves on. Nothing changes
  for a database that has already run it (staging and production).
- **Dashboard, Import pictures:** each press added another copy of the share picture
  (`img-b0fc5965f7.jpg` is stored as WebP, so it was never recognised as already there). It is now
  recognised. Copies already in a Media Library are harmless and can be deleted there.

### Added

- **`/version.txt`:** the release and the commit the deployment was built from, in plain text, so staging
  or the live site can be compared with the repository without signing in. Not indexed.
- **Structured data:** the practice's own "Dentist" entry now names the website, a picture and a stable
  id on every page (47 pages carried the name, address, phone and hours but no `url` or `image`).
- **`scripts/audit/check-staging.sh`:** a read-only check of a deployed site (GET requests only, no
  sign-in, nothing secret): release, robots.txt, the sitemap, every page's status, title, H1, canonical
  and indexing, the sign-in page, ten old addresses and the search list, with a pass or fail summary.
- **`scripts/audit/neon-row-counts.sql`:** row counts for the Neon console, SELECT only.

### Changed

- **Dashboard wording:** the Import help said "the 42 photographs"; it now says "the website's
  photographs" (111 at this release).

### Not changed, listed for the practice or for later (docs/GO-LIVE.md, "Final audit")

- Titles over 60 characters (4 pages) and descriptions over 160 (15 pages): SEO wording, left as written.
- "No SmileOX intake address": enquiries go to reception and rowayne@gyaclients.com only.
- `npm audit`: 2 high (dompurify inside the /cms code editor, ws inside Payload). Neither is on the public
  site. To go with the Next.js security upgrade after go-live.

## [2.12.9] - 2026-12-14

Christine's own photos of 12 Dec 2026, now used as she sent them (SmileOX VA-1977, VA-1980, VA-1986), after
the Claude in Chrome check of 14 Dec 2026 found that v2.12.8 had used the frames beside them and older
photos of the same rooms. A small photo round before the final review: nothing goes live until the clinic
(Nish) approves. Update to the existing repository, on top of v2.12.8 (`92f3ca3`).

### Changed

- **Homepage "Location & Clinic Tour":** IMG_3475, the corner shot Christine named first (v2.12.8 used
  IMG_3474, the frame beside it). Framed so the sign and the corner of the building stay in view at every
  width, and so the sign clears the small label on small laptops.
- **Contact, the band at the top:** IMG_3486, the entrance with the ramp, handrail and glass door, in place
  of the old close-up of the sign. The shade stays behind the words and lifts towards the sides, so the way
  in can be seen (tied to this photo).
- **Feeling Nervous "Just tell us you're anxious" and the Our Clinic banner:** her wider photo of the
  waiting area (18-image13), in place of the older, tighter photo of the same planters.
- **Our Clinic "A few corners of the practice", first photo, and the FAQ banner:** her photo of the
  reception desk and lit sign (03-image27), in place of older photos of the reception.
- **Our Clinic "A few corners of the practice", last photo:** her close-up of the waiting bench and teal
  cushion (12-image24), in place of the close-up of the tooth emblem (the emblem is in the first photo).
- **Dashboard:** migration `20261214_110000_christine_photos_as_sent` (7 photos, 1 description), only where
  a slot still holds the v2.12.8 photo and nothing was chosen in the dashboard. The five new photos are in
  the Media Library list (`docs/build-notes/image-manifest.json`): run Import in the dashboard to add them.

### Photos

- New: `img-49d13126f9.webp` (IMG_3475, 1200 x 900, 104 KB), `img-09649775b2.webp` (IMG_3486, 1600 x 952,
  131 KB), `img-843d6ad7b8.webp` (03-image27, 1280 x 720, 83 KB), `img-a9b88590a4.webp` (18-image13,
  1152 x 864, 85 KB), `img-01838e6aba.webp` (12-image24, 1280 x 720, 104 KB).
- From `tnc-v2.12.9-photos.zip`. Resized down or cropped only (IMG_3486 loses a strip of sky and road),
  encoded once, nothing added or removed, no metadata (no EXIF, GPS or XMP). Never enlarged.
- Checked at full size: no people. Reflections in the windows show buildings and parked cars with no
  readable number plate.

### Kept as they were (a new photo would be softer, or does not fit)

- **About Us "We're here to care", New Patients "135 Lawes Street", the homepage banner and Offers box:**
  the reception photos there are 1,176 to 1,920 px wide; 03-image27 is 1,280 px, so it would look softer.
- **About Us banner:** 24-image22 (the hallway) is not used. At the banner crop the hand basin fills the
  clear side of the photo and reads as a bathroom, with a bin liner in the open shelf under it. Cropped to
  the sign and the corridor alone it is 640 px wide, softer than every hallway photo on the site.
- **/contact alternatives** (image30, IMG_3477) and the **Location alternatives** (IMG_3474, IMG_3477,
  IMG_3486) are in the previews only. IMG_3477 has a person visible through the right-hand window, so it
  could only be used cropped.
- The share image (`img-b0fc5965f7.jpg`, set in `src/site.config.ts`) is the same sparkle close-up of the
  sign as the old Contact photo. Not changed: nobody asked, and it changes every link preview.

### Not changed

- The offer band, the team, the offers and the Saturday deposit wording, "Coming soon", the header, menus,
  the tooth glow and the other banners.

## [2.12.8] - 2026-12-14

Christine's emails of 11 and 12 Dec 2026 ("Names for dentists" 1:05 AM, "different photos" 1:19 AM, "Photos"
9:17 AM) and Rowayne's VA-1670 notes of 11 to 13 Dec 2026. The final review preview: nothing goes live until
the clinic (Nish) approves. Update to the existing repository, on top of v2.12.7 (`3e8bd51`).

### Changed

- **Homepage "Who we are and how we care", laptops and desktops:** shown as on Christine's phone. The photo is
  enlarged from its right-hand side so the display shelves and the plant in the wall niche fill the box (the
  notices on the pillar are out of view), with a lighter shade behind the words. Phones unchanged. The photo
  file is unchanged; the look is tied to it, so another photo chosen in the dashboard gets the usual look.
- **Homepage "Location & Clinic Tour":** Christine's new photo of the corner of the clinic (12 Dec 2026),
  framed so the Tooth n Care sign and the corner of the building are in view at every width, with the shade
  behind the words only. It crops well on phones, so no separate phone photo is needed.
- **New patient offer band:** the aqua shade Christine liked is back (a teal wash with a soft aqua glow over
  the photo, and a deep teal fade behind the words), over the v2.12.5 layout she is happy with. The family's
  faces stay in view on laptops (checked at 1280, 1366, 1440, 1536 and 1920 wide); phones keep their crop.
  The "movement" she missed was the pinned photo of v2.12.4 and earlier: on laptops it stayed still while the
  page scrolled past, so the band only ever showed the lower half of the family. Since v2.12.5 the photo
  moves with the page on laptops, as on phones. It was not the laptop's "reduce motion" setting.
- **The stock family photo** (`img-185b536179.webp`) is replaced everywhere it was used:
  - About Us, "A practice that belongs to its town": the Tooth n Care Dental Clinic sign on the clinic's side
    wall (Christine's photo of 12 Dec 2026, `img-de9fbaeeab.webp`);
  - Restorative Dentistry, "Come in if": the patient holding a dental implant model (the homepage Dental
    Implants photo, as Christine asked on 21 Nov 2026);
  - the Restorative boxes on Services, Dentist in Maitland, Metford and Thornton and the Restorative result in
    the homepage search: the homepage's Restorative photo.
  The offer band's family photo (a different one) stays.
- **Feeling Nervous, "Just tell us you're anxious":** the waiting room with the plants and the long bench, in
  place of the photo with the open cupboard and the bin.
- **Dashboard:** migration `20261214_100000_clinic_photos_final_review` (8 photos, 3 descriptions, 1 search
  result), only where a slot still holds the v2.12.7 photo and nothing was chosen in the dashboard. The two
  new photos are in the Media Library list (`docs/build-notes/image-manifest.json`): run Import in the
  dashboard to add them.

### Photos

- New: `img-ed36074f9b.webp` (1200 x 900, 99 KB) and `img-de9fbaeeab.webp` (1000 x 750, 84 KB), from the
  "Photos" email. Resized (and the wall photo cropped) only: nothing added or removed, no metadata (no EXIF or
  location data). The originals are not in the repository.
- Checked at full size: no people, no readable number plates. The building has "135" on it, matching the
  address on the site.

### Not changed

- Before and after: no photos this round; "Coming soon" stays preview only.
- Offers ($249, whitening, seniors, the Saturday deposit wording), the team, the header and menus, the tooth
  glow and the other banners.

## [2.12.7] - 2026-12-11

Christine's emails of 10 Dec 2026 (10:53 PM "Names for dentists", 11:17 PM "Dr Dimple") and Rowayne's
handover notes of 10 Dec 2026 (VA-1670). Update to the existing repository, on top of v2.12.6 (`933be17`),
which this release includes if it was not pushed. For the preview: "Keep this on the preview for review."

### Changed

- **Names:** the headings keep the short names everyone knows (Dr Nish, Dr Nav, Dr Rav, Zoe, Dr Dimple).
  The full name now starts the AHPRA line on the Our Team card, homepage slide and profile for Dr Nish
  (Dr Nisheeth Agrawal), Dr Nav (Dr Navneet Karan) and Dr Rav (Dr Ravneet Kaur Arora, the register name):
  "Dr Nisheeth Agrawal · AHPRA Reg. No. DEN0001323856" (`PRACTITIONERS.*.fullNameOnAhpraLine`). Their
  Person structured data has the full name as `name` and the short name as `alternateName`. Zoe is
  unchanged; Dr Dimple has no verified full name or number yet.
- **Dr Dimple, visiting dentist:** her card says "Visiting Dentist", and her card and slide add "Dr Dimple
  visits Tooth n Care regularly to see patients for orthodontic treatment. Please call us to check when
  she's next in." (preview only until approved). No dates, schedule or specialist title; the build stops
  if the line names one. `specialistOrthodontics` stays false.
- **Before and after: "Coming soon"** on Envision Your Smile, where the Smile Gallery sits (the gallery
  shows nothing while its photo slots are empty). A simple card with the tooth outline, no images. Preview
  only (`LOOK.beforeAfterComingSoon: 'preview'`), and it hides itself once the gallery has photos.
- **Saturday deposit:** "A $50 deposit is required at the time of booking for Saturday appointments." on
  Fees & Payments and in the FAQ and its structured data. Still preview only (`OFFERS.deposit`).
- **Dashboard:** migration `20261211_100000_names_deposit_wording` (the deposit wording and the
  structured data names), only where unchanged since v2.12.6.

### Checked, not changed

- Qualifications: neither Nish's bios nor the old site give Dr Nish or Dr Rav a degree, so none is shown
  (`docs/qualifications-check-v2.12.4.md`, v2.12.7 note). Dr Nav, Zoe and Dr Dimple unchanged.
- The booking link: unchanged. The website takes no payments; the deposit has to be set in the
  practice's booking system.
- Seniors discount, whitening, the $249 offer, the tooth glow, banners and photos: unchanged.

### Docs

- `docs/recommendations-for-christine-2026-12-11.md` (for Rowayne).
- `docs/COPY-LOG.md`, `docs/GO-LIVE.md`, `docs/qualifications-check-v2.12.4.md`.

## [2.12.6] - 2026-12-10

SmileOX tasks of 10 Dec 2026: VA-1950 and VA-1949 (Nish via Christine, 12:48 PM: the new patient offer
is now $249) and VA-1957 and VA-1954 (Christine, 6:40 PM: Dr Nav's post-nominals). Update to the
existing repository, on top of v2.12.5 (`14a5a83`). For the preview.

### Changed

- **New patient offer: $249** (was $199) everywhere it appears: the homepage band, Current Offers (card
  and terms), New Patients, Check-ups, Oral Hygiene, six treatment pages with a costs section, the
  ten suburb pages, the FAQ and its structured data, the homepage site search list and the Google
  description that names the offers. The wording is otherwise unchanged; the no-gap threshold is the
  same figure ("covers $249 or more, or a flat $249 without cover"). Inclusions and "New patients only."
  are unchanged.
- **One setting for the price:** `OFFERS.newPatient.price` in `src/golive.config.ts`. The pages say
  `{{site:newPatientPrice}}` (shown as `{new-patient-price}` in the dashboard), so the next change is
  that one edit. The build checks and the go-live tests read the price from the same place.
- **Current Offers:** "Offers current as of 10 December 2026 and ongoing until further notice."
- **Dr Nav's post-nominals**, exactly as supplied: "BDSc (CSU), FRACDS (GDP), FICOI, PGDipClinDent",
  between his name and his AHPRA line on his Our Team card and homepage slide, under the heading of his
  profile, and as `honorificSuffix` in his Person structured data (`PRACTITIONERS.nav.postNominals` in
  `src/team.config.ts`; the same setting works for anyone else once supplied). His bio sentence is
  unchanged until the practice confirms the diploma's full name.
- **Dashboard:** migration `20261210_110000_offer_249_dr_nav` makes the same changes, only where the
  value is still as v2.12.5 left it; anything edited in the dashboard is left alone and named in the log
  as "Not changed". A second run says "already on v2.12.6"; undo puts v2.12.5 back.

### Docs

- `docs/COPY-LOG.md`: the price, the date line and the post-nominals.
- `docs/GO-LIVE.md`: Dr Nav's diploma name to confirm; $199 outside the website (ads, Business Profile).
- `docs/qualifications-check-v2.12.4.md`: v2.12.6 note on the post-nominals.

## [2.12.5] - 2026-12-10

Christine's emails of 9 Dec 2026 (6:48, 7:31 and 7:48 PM) and 10 Dec 2026 (10:00 AM), her laptop video,
and Rowayne's handover note of 10 Dec 2026 (VA-1670). Update to the existing repository, on top of
v2.12.4 (`94f83e0`), which this release includes if it was not pushed. For the preview.

### Changed

- **Page banners on phones and tablets, like the homepage boxes.** Below 1024 px the photo now shows
  clearly across the top of the banner at full brightness, and the words sit below it with the shade
  behind them only (it used to read as a teal tint over the whole photo). From 1024 px up the banners
  keep the v2.12.3 left fade. Same `--photo-*` values; nothing new to tune.
- **Our Team banner:** the "Smile With Confidence" sign is readable above the heading on phones and
  beside it on laptops (the photo starts a little in from the left there, under the fade).
- **Banner buttons:** the outlined button has a soft dark backing, so its words pass WCAG AA over the
  clear part of the photo. Six bright photos get a deeper patch behind the words (`--photo-local`):
  Check-ups, Crowns & Bridges and Restorative Dentistry, Emergency, White Fillings, and with a stronger
  left fade (`--photo-edge`) General Dentistry, Wisdom Teeth Removal and White Fillings.
- **Homepage new patient offer band: the family's faces in view** at every width (Christine's video
  on her HP laptop showed mostly bodies). The photo was pinned to the whole window, so the band only
  showed the slice behind it. It now moves with the band: on laptops and desktops it fills the right
  of the band, placed on the faces, with the v2.12.3 left fade in place of the all-over tint, and the
  words, chips and buttons on the left; on phones and tablets the whole photo sits across the top with
  the words below. Same photo file, full resolution.
- **$50 deposit: Saturday appointments.** Every sentence that tied a $50 deposit to the new patient
  offer is gone (homepage, Current Offers, New Patients, Check-ups, treatment and suburb pages, FAQ and
  its structured data; they were never on the website, switched off since v2.12.0). Fees & Payments
  and the FAQ now say "A $50 deposit is required to book a Saturday appointment." on the preview only,
  for the practice to approve (`OFFERS.deposit`, a booking term, in `src/golive.config.ts`).
  `docs/COPY-LOG.md` records it. "New patients, walk-ins and Saturday appointments all welcome" is
  unchanged.
- **Zoe's AHPRA number** (DEN0002438189, from her certificate via Christine) under her name on her Our
  Team card, homepage slide and profile, and as the `identifier` in her Person structured data. Her
  name stays Zoe Xu (the certificate has Nuo Xu).
- **Tooth glow approved** (Christine, 9 Dec 2026): `LOOK.toothGlow` is `true`, so it is on the live
  website too, in the same four places. No new places.
- **Dashboard:** migration `20261210_100000_saturday_deposit_zoe` makes the same wording changes, only
  in fields still as v2.12.4 left them, and puts Zoe's number on her Team record if still empty. A
  second run says "already on v2.12.5"; undo puts v2.12.4 back and keeps dashboard edits.

### Checked, not changed

- The other wide photos at 1366 and 1536 (homepage banner, the "Ready to smile with confidence?" bands,
  the Contact band, Fees & Payments and New Patients wide photos): the subject is in view.
- Names: none changed. Christine is asking each person (10 Dec 2026).

### Docs

- `docs/GO-LIVE.md`: glow approved; deposit wording to approve; check Zoe's number on the register
  before launch; Dr Dimple's number still needed; names pending.
- `docs/COPY-LOG.md` (new).

## [2.12.4] - 2026-12-09

AHPRA registration numbers and qualifications (Christine's emails of 9 Dec 2026, 3:34 to 3:57 PM,
and Nish's clinician bios of 20 Nov 2026). Update to the existing repository, on top of v2.12.3
(`335e29e`). For the preview.

### Changed

- **AHPRA numbers for Dr Nish (DEN0001323856) and Dr Nav (DEN0002060557)**, from the register
  screenshots Christine sent (`src/team.config.ts`). They show as "AHPRA Reg. No. ..." on their Our
  Team cards, homepage slides and profile pages, and as an `identifier` in the Person structured
  data on their profile pages. Dr Rav's number is unchanged (DEN0002297808, the same as sent today).
  Zoe's and Dr Dimple's are still needed; nothing shows for them.
- **The AHPRA line sits under the name** on every Our Team card and homepage slide, where Dr Rav's
  and Dr Dimple's already were (it was at the end of the bio for Dr Nish, Dr Nav and Zoe).
- **Dr Nav's qualifications, in the words of his bio:** a Fellowship with the Royal Australasian
  College of Dental Surgeons, a Postgraduate Diploma in Aesthetic and Restorative Dentistry, and a
  Fellowship with the International Congress of Oral Implantologists. On his card, and on his
  profile (paragraph and list; "(FRACDS)" removed, no post-nominal letters). His slide has the
  Royal Australasian College Fellowship back, held back since v2.12.2. Two profile list items that
  repeated the paragraphs ("Practising in Newcastle and the Hunter since 2017", "Enjoys full-mouth
  rehabilitation and complex treatment planning") make room for them.
- **Zoe's card:** her two degrees, the university and the years, in the words of her bio.
- **Dr Dimple's card:** "She holds a Bachelor of Dental Surgery and a Master of Dental Surgery in
  Orthodontics." (`DR_DIMPLE.qualifications`). Her title stays Dentist; the build now stops if her
  bio or qualifications would call her an orthodontist or a specialist while
  `specialistOrthodontics` is false.
- **Dashboard:** migration `20261209_100000_ahpra_qualifications` makes the same changes, only in
  fields still as v2.12.3 left them, and puts the two numbers on the Team records if still empty.
  A section whose bios were edited keeps its layout (the line stays at the end of the bio, never
  twice). The log names anything left alone; a second run says "already on v2.12.4". Undo puts
  v2.12.3 back and keeps dashboard edits.

### Checked

- AHPRA wording: "highly qualified", "excellent clinical outcomes", "exceptional chairside
  manner", "highly skilled" and "the best possible treatment outcomes" are in the bios only, not
  on the site. Nothing to change.

### Docs

- `docs/qualifications-check-v2.12.4.md`: each practitioner's bio wording, what the site shows,
  and what is still needed.
- `docs/GO-LIVE.md`: numbers for Dr Nish, Dr Nav and Dr Rav done; Zoe's and Dr Dimple's numbers,
  Dr Nish's and Dr Rav's degrees and Dr Dimple's registration type still open.

## [2.12.3] - 2026-12-09

Christine's emails of 8 and 9 Dec 2026 and her mock-up of the homepage boxes: the photos were "way
too dark all over". Update to the existing repository, on top of v2.12.2 (`169bc7e`). For the
preview, for her review.

### Changed

- **Page banners and homepage boxes: a fade from the left into a clear photo**, as in her mock-up,
  in place of shading over the whole photo. Charcoal with a hint of aqua (`--photo-fade`), 0.6 at
  the left edge (translucent: the photo shows behind the words), gone by 52% of the width (62% for
  the boxes at 1100 px and below). The right side is the photo as taken: the dimming (`--photo-img`)
  is now 1 and the top-to-bottom layers are gone.
- **The words stay readable without darkening the photo:** a little brighter over photos
  (`--photo-copy` #eef6f6, regular weight; labels `--photo-label` #7FF6F0), a soft text shadow, and
  a soft patch of shade that hugs the text block only (`--photo-local`). Deeper patches, tied to the
  photo, on the Our Technology, Envision Your Smile and New Patients boxes and the Our Technology
  banner. Every banner, box and band measures WCAG AA at 1440, 1024 and 390 (201 measurements).
- **Phones:** no more even shading over the whole box. The shade sits behind the words only and
  fades out above them; the boxes are taller, so the photo shows clearly above the words. Photos are
  placed so the subject is in the clear part: Dr Nish's face on Meet the Team (fully visible at 375,
  390 and 430), the lounge on About Us, the Tooth n Care sign on Location & Clinic Tour. The v2.12.0
  per-photo "deeper on phones" overrides are gone.
- **Homepage offer band:** shading unchanged; a soft shadow under its wording, which measured 4.4:1
  at 1024 before. The homepage banner and the closing bands are unchanged.
- Option B (lighter: 0.45 at the edge, gone by 40%) is in the screenshots only. It drops below AA in
  16 places.

## [2.12.2] - 2026-12-08

Fixes from the SmileOX audit of the "ToothnCare Edits" tasks (8 Dec 2026). Update to the
existing repository, on top of v2.12.1 (`49517d4`).

### Changed

- **Dr Dimple's line is back** on her Our Team card and her homepage slide: "Dr Dimple has a
  special interest in orthodontics, clear aligners and digital dentistry." (Nish's bios,
  21 Nov 2026). v2.10.0 took it off while her registration was unconfirmed; Rowayne asked for
  it back on 8 Dec 2026. Her title stays Dentist, and no qualifications are listed.
- **Homepage team slider: only what the practice supplied**, and the same as Our Team:
  - Dr Nish: his interests as in his own bio of 21 Nov 2026 (cosmetic dentistry, veneers,
    wisdom teeth surgery, complex extractions and full-mouth rehabilitation), in place of the
    older list from the practice's previous website, which named dentures.
  - Dr Nav: "A Fellow of the Royal Australasian College of Dental Surgeons." held back, as on
    Our Team, until the qualification's exact name is confirmed.
  - Kept, from the practice's previous website (meet-our-teams.htm): Dr Nish's sense of humour
    and the tags Cricket Junkie, Family Time and Great Sense of Humour; Dr Nav's "calm" manner,
    complex cases and the tags Avid Reader, Exotic Cooking and Video Games; Zoe's work with
    children and the tags Travel, Meeting New People and Fun & Cheerful.
  - Migration `20261208_120000_team_slider_sources` makes the same change in the dashboard,
    only on a slide still as v2.12.1 left it; the log names any slide it leaves alone. Undo
    puts v2.12.1 back.
- **Header phone button at every desktop width.** From 1024 to 1240 px it used to be hidden,
  leaving only Book Online. It now shows there in a compact size (11.5 px, 12 px padding), with
  the menu gap, letter spacing and logo (42 px) a little smaller to make room. Nothing wraps;
  checked at 1024, 1054, 1100, 1180, 1280, 1366 and 1440, at the top of the page and scrolled.
- **Phone header once it sticks.** Scrolling down made the logo 46 px tall on phones too,
  which pushed the menu button off the right edge (13 px at 375, more at 360 and 320). The
  logo now keeps its phone size, so the logo, Book Online and the menu button stay on screen
  with 12 to 16 px to spare at 320, 360, 375 and 390. Tap targets stay 44 px or more.

### Docs

- `docs/GO-LIVE.md` 7g: the SmileOX audit is closed; the Preventative tile and the before and
  after photos are left on purpose.

## [2.12.1] - 2026-12-08

Closes Rowayne's "Tooth n Care website: photo editing handover" email thread (18
messages, 20 Nov to 7 Dec 2026): every request checked against the build, the
checklist in `docs/GO-LIVE.md` section 7g. Update to the existing repository, on top
of v2.12.0 (`50ce06c`), which this release includes if it was not pushed.

### Changed

- **Whitening take-home kit on** (`OFFERS.whiteningKit` in `src/golive.config.ts`).
  Nish supplied the words himself (21 Nov 2026, 4:11 AM: "$750, including a
  take-home whitening kit valued at $350 at no extra cost") and Christine confirmed
  on 7 Dec 2026 that the whitening offer is current and ongoing. The Current Offers
  card and the Teeth Whitening price sentence now show it, in the same words. The
  FAQ and the structured data never mention the kit or the price, so nothing changes
  there. "At a discounted rate" and "half price" stay off (`whiteningDiscount`): the
  usual price is still not confirmed.
- The hidden reviewer note under the whitening card no longer asks for the value of
  the kit. Migration `20261208_110000_whitening_kit_on` makes the same change in the
  dashboard, only where the note is still as v2.12.0 left it. Undo puts it back.
- **Tooth glow** (Christine, 21 Nov 2026, 7:38 PM), built in v2.10.0 but switched
  off, is now on the staging preview for the practice to see, and still left out of
  a build for www.toothncare.com.au (`LOOK.toothGlow: 'preview'` in
  `src/look.config.ts`). It now:
  - uses the practice's own tooth outline (the logo shape, as on the illuminated
    sign in the clinic: `public/images/tooth-glow.svg`) instead of a generic icon;
  - is also on the Laser Dentistry banner, behind the words and above the photo's
    shading, as well as FAQ "Your Visits & Our Practice", "What we use the laser
    for" and Our Team "Related pages";
  - hangs off one class, `tooth-glow`, with all its styling in
    `public/styles/tooth-glow.css` (replacing the three files in
    `public/styles/glow/`);
  - is fainter (9% opacity, 8% on the banner, 6 to 7% on phones, where it sits
    mostly off the right edge). Every text box in the four sections still passes
    WCAG AA at 1440, 1024 and 390 px; the lowest is 4.68 to 1 (the banner's small
    label on a phone, the same as without the glow).
- **Client guide** (`docs/CLIENT-GUIDE.md` and `Tooth-n-Care-Website-Guide.pdf`,
  version 2.12.1): a short "Offers" part (what the practice can change, what the
  outlined words are, and what to ask GYA for), and offer wording in the "Where to
  change what" table.

### Added

- `npm run qa:golive` checks the whitening card and the Teeth Whitening price with
  the real settings: the kit shows exactly when `whiteningKit` is on, in the same
  words on both, and "discounted rate" or "half price" never shows while
  `whiteningDiscount` is off.
- The check after each build also looks for the wording of every offer that is
  switched on (homepage, Offers, New Patients, Teeth Whitening) and notes any that
  is missing. A note only, as the practice may have reworded a page on purpose.

### Docs

- `docs/GO-LIVE.md`: section 7g, the thread checklist and one list of what is still
  needed from the practice. The launch date line and section 7a's table are brought
  up to date (all four offers have been on since v2.12.0).

## [2.12.0] - 2026-12-08

Christine's email of 7 Dec 2026 (lighter photos, all offers up, an Offers box on
the homepage). Update to the existing repository, on top of v2.11.1 (`01aecf2`),
which this release includes if it was not pushed.

### Changed

- **Lighter photos with a deep teal and aqua tone.** One set of shading values
  (`--photo-*` in `public/styles/mobile-fixes.css`) for the page banners, the
  homepage boxes, the homepage banner, the homepage offer band and the closing
  photo bands. The shading is a deep teal instead of near-black, with a soft aqua
  glow from the side away from the words. It stays strong only behind the words
  (0.72 to 0.86, was 0.94 to 0.98) and opens up across the rest of the photo
  (0.06, was 0.14 to 0.3), and the photos show at 92% brightness (was 74%). On
  phones the shading is even across the photo (the old phone rule never applied,
  so words sat over the bright side). The photos themselves are unchanged. Every
  banner and box passes WCAG AA at 1440, 1024 and 390 (14 places failed before,
  mostly on phones); four photos have slightly deeper shading for that (listed in
  the release report).
- **All four offers are up** (Christine: "Current ones we still have available"):
  new patient first visit, Philips ZOOM whitening $750, children's dental with
  CDBS and the 5% seniors discount, ongoing until further notice. The cards use
  the old site's wording. Terms the old site did not give are held back by new
  switches in `src/golive.config.ts` (deposit, combining, whiteningDiscount,
  whiteningKit), on every page, the FAQ and its structured data: see
  `docs/GO-LIVE.md` 7f. "no-gap with a participating health fund" now reads
  "no-gap if your health fund covers $199 or more", as the old site says.
- The `previewOnly` hold from v2.11.1 is lifted: the offers show on the live
  domain too.
- **Homepage Offers box** in the Get to Know Us grid, a wide final row, linking
  to Current Offers, with the reception photo from the Offers banner.

### Fixed

- The FAQ "Why is there a $50 deposit on the new-patient offer?" showed even
  while the new patient offer was off. It now follows the deposit switch.

### Database

- Migration `20261208_100000_offers_box_8dec` makes the wording, layout and
  structured data changes and adds the Offers box, only where nothing was
  changed in the dashboard. Undo puts v2.11.1 back.

## [2.11.1] - 2026-12-07

Update to the existing repository, on top of v2.11.0 (`efe4cb4`).

### Changed

- **New patient and Teeth Whitening offers on the staging preview** (Rowayne,
  7 Dec 2026), so the practice can see them in place while it confirms the
  details: the homepage New Patient Offer section, the New Patient Offer
  link in the menu, and both cards on Current Offers next to the CDBS, all
  with their approved wording, prices and inclusions. A new switch,
  `previewOnly` in `src/golive.config.ts`, shows an offer on
  toothncaresep10.vercel.app (and any Vercel preview) before its period is
  set. A build for www.toothncare.com.au still leaves both out until the
  practice confirms the offer period and conditions (`docs/GO-LIVE.md` 7e),
  as AHPRA requires. The check after the build applies the same rule.
- The dashboard's note on those pages says the offers show on the staging
  preview only.

## [2.11.0] - 2026-12-06

Nish's feedback of 2 Dec 2026 (Christine's email, forwarded by Rowayne on
3 Dec with his checklist). Update to the existing repository, on top of
v2.10.0 (`a507b80`). For the practice to review on the preview before it is
published.

### Changed

- **Dr Rav and Dr Dimple's photos** now match the other dentists' portraits.
  The photos Christine sent (image0.png and image1.png) are the same
  photographs already on the site, matched pixel for pixel, not by face:
  image0 is Dr Dimple's, image1 is Dr Rav's. They are now framed like
  Dr Nish, Dr Nav and Zoe (face size and eye line), 1200 x 900 WebP,
  cropped and resized only: `dr-rav-2.webp` and `dr-dimple-2.webp`. On the
  Our Team cards, the homepage team slider, Dr Rav's profile page (still
  switched off) and its structured data. Photo descriptions follow the
  other dentists' pattern ("Dr Rav, dentist at Tooth n Care" on the card,
  the name alone on the slide).
- **Homepage banner:** the heading is a step larger ("Smile" 173 to 194 px
  and "With Confidence" 26 to 31 px at 1440 wide; about 12 to 20% larger at
  every width) and the search line at the top is larger (14 to 16 px). The
  Book Online button is filled and glowing like Book Online in the header
  (contrast 8.9:1). The phone button beside it is unchanged.
- **Orthodontics tile** on the homepage shows braces (the photo already on
  the Metal Braces page) instead of a check-up.
- **Desktop menus:** every dropdown shows all its items without scrolling,
  down to a 1280 x 720 laptop with browser bars. Get to Know Us is two
  columns of four; the Services lists are tighter. The menu no longer
  closes when the pointer slips a little past its edge (an invisible margin
  of about 26 px), and the gap under the menu item is bridged. Click, Tab
  and Escape work as before.
- **Phone menu:** one section opens at a time and scrolls to the top of the
  menu; sections show at full height in the one scrolling menu (no small
  scroll boxes); the last item clears the Call and Book Online bar; the
  header is solid while the menu is open.

### Fixed

- Tablets and small laptops (761 to 1023 wide) use the menu button since
  v2.10.0, but that menu was missing Get to Know Us, Services and
  New Patients & Offers. They now show there too.

### Not changed

- **Offers:** the New Patient and Teeth Whitening offers stay switched off.
  The practice has not yet confirmed the offer periods and conditions asked
  on 25 Nov (`docs/GO-LIVE.md` 7d and 7e). Current Offers shows the
  Children's Dental Benefits Schedule only until then.

### Database

- Migration `20261206_100000_feedback_2dec` changes Dr Rav's photo and photo
  descriptions and the Orthodontics tile in the dashboard database, only
  where they are still as v2.10.0 left them. Undo puts v2.10.0 back.

## [2.10.0] - 2026-11-25

Nish's review of the preview on a laptop (Christine's emails of 21 Nov 2026,
9:11 PM to 10:42 PM). Update to the existing repository, on top of v2.9.3
(`64c43b8`). Not live yet: this round is for the practice to approve.

### Changed

- **Header** (email "Font"): the address and email in the top bar are larger
  (11 to 13 px), medium weight, and in the aqua they used to turn on hover
  (`#7FF6F0`, white on hover); the logo is larger (46 to 54 px tall on
  desktop); the menu is a little larger and bolder (11.5 px 500 to 12.5 px
  600); the phone number and Book Online buttons are larger and bolder
  (12 to 13 px, 500 to 600), the phone button now with a bright edge on a dark
  fill and white text. The homepage banner's Book Online and phone buttons
  match (14 to 15 px, 600). The header keeps its height at every width.
  - 1024 to 1240 px: a step smaller (logo 46 px, menu 11.5 px) so the menu
    still fits on one row with the new item.
  - Below 1024 px tablets use the phone menu (logo, Book Online, menu
    button). Before, the desktop menu pushed Book Online off the screen at
    768 px.
  - Phones up to 430 px: the logo is a little smaller so the menu button is
    fully on screen (it sat partly off the right edge at 390 px).
  - Light mode (the footer switch): the top bar words are a deep teal so they
    stay readable.
- **Menu** (emails "Font" and "Re: Font"): a "New Patients & Offers" item
  between Services and Fees, with New Patient Offer (shown only while that
  offer is switched on), Current Offers and New Patients Welcome; the same in
  the phone menu. "Fees & Payment Options" becomes "Fees & Payments", as the
  phone menu already says, so the menu fits.
- **Homepage new patient offer**: the section moves up to just after "We're
  here to care", and lists what the first visit includes (full exam,
  treatment plan, X-rays, scale and clean, fluoride, all from its approved
  wording). It still shows only once the offer period is set in
  `src/golive.config.ts`, so the public homepage does not change yet. The
  Offers page's new patient card gets the anchor `#new-patient-offer`.
- **Service photos** (email "Stock Photos"): the Cosmetic Dentistry tile now
  shows teeth whitening (the photo already used for Teeth Whitening on the
  Cosmetic Dentistry page); the Restorative Dentistry tile and page banner
  show crowns and a bridge (the photo already used for Crowns & Bridges).
  The Preventative tile is unchanged: the old cosmetic photo is a clear
  aligner in its case, not a mouthguard.
- **Dr Dimple**: her photo (email "Dr Dimple", 9:11 PM) on her Our Team card
  and homepage slide, cropped to match Dr Rav's portrait. Her card and slide
  no longer carry the orthodontics line added in v2.9.3: no orthodontics
  wording until her registration is confirmed. Title stays Dentist.
- Migration `20261125_100000_review_21nov` makes the menu, offer section and
  photo changes in the dashboard database, only where nothing was changed
  there. Undo puts v2.9.3 back.

### Added

- **Tooth glow** (email "Background"), an option for Nish to see, switched
  off: `LOOK.toothGlow` in `src/look.config.ts`. A faint glow of the tooth
  from the site's own icons behind "Your Visits & Our Practice" (FAQ), "What
  we use the laser for" and "Related pages" (Our Team). Not on the Laser
  Dentistry banner, which is a photo. Dark mode only.
- **Client guide** (`docs/CLIENT-GUIDE.md` and `Tooth-n-Care-Website-Guide.pdf`,
  version 2.9.3): a "Where to change what" table at the start; new
  screenshots of the Team screen with the staff photos switched on, the team
  photo help on Dr Rav's card, and a dentist's card in the page editor
  (replacing ones that showed the old bios and the letter R).

### Fixed

- The go-live switch treated any span whose class started with "offer" as an
  offer, so the "New Patients" tag on the homepage offer section would have
  disappeared once the offer was switched on. Only the class "offer" itself
  counts now (a check added to `qa:golive`).

## [2.9.3] - 2026-11-21

The team photos, and the practice's copy corrections of 21 Nov 2026 (Nish's
clinician bios, four surgeries, the whitening price). Update to the existing
repository, on top of v2.9.2 (`ce5727f`).

### Added (first commit)

- **Support team photos on the website**: Debbie, Kathryn, Riley and Layeba
  (loaded in v2.9.1), plus Holly and Christine. Permission: Christine, 20 Nov
  2026 5:57 PM, "given all ok consent to have photo up", sent with the staff
  photos; Rowayne asked on 21 Nov 2026 for the team photos to be added.
  Logged in `docs/GO-LIVE.md` section 7c.
  - `public/images/team-holly.webp`: the newer of Christine's two photos of
    Holly (7:54 PM, "slightly better quality than my first"), as Rowayne
    asked.
  - `public/images/team-christine.webp`: the photo Christine sent of herself
    (7:59 PM).
  - Both matched by the name on Christine's email, never by the picture;
    800 x 600 WebP, no metadata, cropped and resized only, with the same crop
    rule as the other four (560 x 420 of the 1448 x 1086 original, face in
    the middle, eyes at the same height). Christine's photo was taken closer,
    so it uses a slightly wider crop (680 x 510) and the top of her hair is
    cropped.
  - Migration `20261121_100000_staff_photos_on`: loads the two new photos
    and switches on "Show photo on website (permission confirmed)" for the
    six, only where the row still has the photo GYA loaded and no photo was
    chosen in the dashboard. Undo switches them off again.
  - Manifest and photo descriptions updated.

### Changed (second commit)

- **Clinician bios** (Nish, to Christine 20 Nov 2026 10:30 PM; forwarded
  21 Nov 2026), as Rowayne shortened them for the cards (21 Nov 2026,
  7:51 AM):
  - Our Team cards for Dr Nish, Dr Nav, Dr Rav and Zoe; Dr Rav's homepage
    slide and her profile page (still switched off).
  - Dr Dimple: full name "Dr Dimple Sharma" kept for reference, the card and
    slide still say "Dr Dimple"; a one-line bio on her card and slide
    (`DR_DIMPLE.bio`). Title stays Dentist.
  - Not added until the practice confirms the exact names: Dr Nav's
    Postgraduate Diploma and ICOI Fellowship, Dr Dimple's degrees. Dr Rav's
    qualifications are still to come.
- **Dr Nish's experience**: his bio says more than 20 years in dentistry, in
  the Hunter since 2008. Every "nearly ten years" (or "close to a decade")
  was corrected: his card and homepage slide, his profile page (intro, about,
  the highlights line, the page description and the structured data), and
  the about paragraph on ten suburb pages. Only those words changed.
- **Four surgeries, not five** (Nish, 21 Nov 2026): Our Clinic heading,
  wording and page description, and the "Tour Our Clinic" card on Our Team. The
  recovery room stays.
- **Whitening price**: $750, including a take-home whitening kit valued at
  $350 at no extra cost (Nish, 21 Nov 2026), on the Offers card and in the
  Teeth Whitening cost wording; `OFFERS.whitening.priceConfirmed` is now
  true. The offer still shows only once its period is set, so the public
  pages do not change yet. The dashboard note no longer asks for the price.
  The check after the build also looks for "$750" while the offer is off.
- Migration `20261121_110000_client_copy_21nov` makes the same changes in the
  dashboard database, only where the words are still exactly as before.
  Undo puts them back.

## [2.9.2] - 2026-11-20

Dr Rav's photo, and the latest from Christine's "New photo" thread (20 Nov
2026). Update to the existing repository, on top of v2.9.1.

### Fixed (first commit)

- **The Vercel build of v2.9.1 stopped at the check after the build**
  (20 Nov 2026, 10:37 PM). Before the domain switch the site is built for the
  preview address (`NEXT_PUBLIC_SERVER_URL`), so its canonicals, `og:url` and
  sitemap point there and a preview is kept out of Google, but the check
  expected `https://www.toothncare.com.au` and indexable pages, so it flagged
  every page. The check now uses the address the site was built for (the same
  order as `siteUrl()`), accepts that address in links, and allows noindex
  until the site is on the live domain. On www.toothncare.com.au it is as
  strict as before. Reproduced locally with Vercel's settings: 283 problems
  with the old check, 0 with the new one. The old-address check, `[VERIFY]`,
  offers and links are unchanged. Vercel kept serving the last good
  deployment meanwhile.

### Added (second commit)

- **Dr Rav's photo** (Christine, 5:35 PM: taken in reception to match the
  other dentists; Dr Nish and Dr Nav keep their current photos, unchanged):
  `public/images/dr-rav.webp`, 1200 x 900 sRGB WebP, 39 KB, no metadata.
  Cropped and resized only, so her head size, eye line and position in the
  frame match the part of Dr Nish's and Dr Nav's photos that the cards and the
  slider show (the 4:3 middle of their 1600 x 900 files). A 1600 x 900 file
  like theirs would have meant enlarging the 1448 x 1086 original, so it is
  4:3, which is exactly what the card and the slide display.
  - on her Our Team card and her homepage slide, in place of the letter R
  - on her profile page and in its structured data ("image"), ready for when
    the page is switched on (it stays off until her bio arrives)
  - in the Media Library import, so the practice can see and replace it
  - photo descriptions "Dr Rav, Dentist", from the name setting (so it becomes
    her full name if `showFullName` is ever switched on)
  - no colour wash on her card and profile photo, as the other dentists'
    portraits have none (`no-tint`, `public/styles/common.css`)
- Migration `20261120_130000_dr_rav_photo`: the same for the dashboard
  database, only where her card, slide and profile page still show the
  placeholder and no photo was chosen in the dashboard. A second run changes
  nothing.

### Changed

- `docs/GO-LIVE.md`, the handover steps and the README: the go-live process
  starts Monday 23 Nov 2026 (about 8 hours of process and checks, per Rowayne
  to Christine, 20 Nov); the exact switch time is to be confirmed. "Missing for
  Dr Rav" is now the bio, qualifications and name choice.
- The staff photo permission log notes Christine's 5:57 PM "given all ok
  consent to have photo up" as an open question; the four switches stay off
  until Rowayne confirms it covers Deb, Kathryn, Riley and Layeba. Holly's
  photo has still not reached the build.
- `docs/CLIENT-GUIDE.md` and the PDF: the dentist photo steps no longer use
  Dr Rav as the example.

## [2.9.1] - 2026-11-20

Christine's approval, Dr Rav before launch, and the staff photos (Rowayne's
emails of 20 November 2026). Update to the existing repository, on top of
v2.9.0. Two commits, so either can be held back on its own.

### Approval, launch date and Dr Rav (first commit)

- **Client approval recorded:** Christine confirmed on 20 Nov 2026 that the
  practice is happy to go ahead. The launch date is not confirmed (Monday
  23 Nov was proposed): the Monday wording is gone from `docs/GO-LIVE.md`, the
  handover steps and the update script.
- **Privacy Policy and Terms:** treated as approved with the whole site, as
  both were on the preview Christine reviewed. `GO_LIVE.legalApproved` in
  `src/golive.config.ts` now reads Christine Zammit, 2026-11-20, approval of
  the whole site, so the build no longer warns. Their reviewer notes were
  already left out by the go-live switch, so the pages do not change.
- **Dr Rav ready for her photo and bio**, nothing invented and nothing shown
  until filled in:
  - an empty "Add words" line under her name on the Our Team card and on her
    homepage slide, which the practice can fill in from the dashboard. Empty,
    it renders nothing (new `data-hide-empty` marker, `src/lib/parts.ts`)
  - her profile page, `content/pages/dr-rav.json` at `/dr-rav`, built from Dr
    Nav's layout with her name, "Dentist", her AHPRA line and a Person entry
    in the structured data. It stays off the website (no page, no link, not in
    the sitemap or the 404 list) until `PRACTITIONERS.rav.profilePage` is
    true, and the build stops if it is switched on before the page has its
    bio. The address stays `/dr-rav` whichever name is shown.
  - the "View profile" links on her card and slide appear with the page.
  - structured data leaves out the see-through placeholder picture behind a
    monogram, so no page claims it as a photo.
- Migration `20261120_110000_rav_profile_ready`: the same card and slide
  change for the dashboard database, only where the layout is still as v2.9.0
  had it; a second run changes nothing.
- `docs/CLIENT-GUIDE.md` and the PDF: "Adding a new dentist's photo and bio".
- The check after every build now also opens each page's own stylesheets, so a
  new page without its styles stops the build.

### Staff photos (second commit)

- **Photo switch per person:** a support team photo now shows on Our Team only
  once "Show photo on website (permission confirmed)" is ticked (Team screen,
  for the practice and GYA; `photoApproved` in `content/team.json`). Off, the
  card is exactly as before (the first letter). On, the photo shows with the
  automatic teal treatment in the same 4:3 frame, so nothing moves.
- **Deb, Kathryn, Riley and Layeba:** the photos Christine sent on 20 Nov 2026
  are loaded (`public/images/team-deb.webp`, `-kathryn`, `-riley`, `-layeba`),
  each matched by her email's subject or body. Cropped 4:3 and resized only,
  800 x 600 sRGB WebP, metadata stripped, about 21 to 27 KB each. All four
  switches are **off** until each person's permission is confirmed. They are
  also in the Media Library import, described with name and role.
- **Holly:** her card takes a photo from the Team screen like the others. Her
  consent is confirmed, so it goes on, shown, as soon as the file arrives.
- The Team screen has a Replace button and a "Show photo on website
  (permission confirmed)" column; Remove photo also unticks it.
- Migration `20261120_120000_staff_photo_switch`: the two Team columns (added
  only if missing), anyone with a photo already chosen keeps showing it, and
  the four photos are loaded switched off (only for a person with no photo of
  their own). A second run changes nothing.
- `docs/GO-LIVE.md`: the permission log and the questions for the practice;
  `docs/CLIENT-GUIDE.md` and the PDF: "Showing a staff photo".

## [2.9.0] - 2026-11-20

Go-live check of the dashboard, the old addresses and SEO, ahead of the planned
switch on Monday 23 November (after Nish's OK). Update to the existing
repository (started from `f15e43b`, v2.8.1).

### Fixed

- **Photo uploads with Vercel Blob:** the `media` table was missing the
  `prefix` and `_objectkey` columns the Blob storage plugin writes, so with a
  Blob token set the Media Library answered with an error (500) and uploads
  failed. New migration `20261120_090000_blob_upload_columns` adds them (if
  not already there), and the plugin now always writes them
  (`alwaysInsertFields: true`). `payload migrate:create` reports no schema
  changes left. The live preview is very likely affected until this deploys.
- **A brand new database** now migrates from scratch: migration
  `20261104_100000_team_and_directions` read columns that only exist after
  later migrations; it now removes the old team row with plain SQL.
- **Large phone photos** (6 to 10 MB, 4032 x 3024) are made smaller in the
  browser (longest side 2400, then 2000 or 1600 if needed) before they upload,
  so they no longer hit Vercel's 4.5 MB request limit. A 7.6 MB photo uploaded
  as 0.9 MB and was stored as a 2400 x 1800 WebP.
- **iPhone photos (HEIC):** converted in the browser where it can, otherwise a
  plain message explains how to send it as a JPG. Too-large uploads also get a
  plain message instead of a generic error.
- **Deleting a photo that is still used:** an Editor is stopped and shown where
  it is used (pages, share pictures, team, posts, settings); an Admin is warned
  with the same list first. Also enforced on the server.
- **Redirect chains:** old suburb folders with a closing slash (`/maitland/`)
  took two hops. Next.js no longer strips closing slashes by itself
  (`skipTrailingSlashRedirect`), 11 rules send each folder straight to its
  page, and a final rule removes a closing slash from anything else in one hop.
- **The check after the build** stopped its local server properly, so the
  build finishes instead of waiting.

### Added (second commit)

- **The go-live switch** (`src/golive.config.ts`, `src/lib/golive.ts`):
  `[VERIFY]` notes never reach a public page, and the $199 new patient visit,
  the 5% seniors discount and the discounted ZOOM whitening show only once
  their offer period (and, for whitening, the price) is entered. Dated offers
  drop off by themselves after their end date. The wording itself is
  unchanged: the dashboard still shows it, outlined, with a note. The Offers
  and Payment Options descriptions and the home page's site search list follow
  the switch. See `docs/GO-LIVE.md` section 7a for what each hidden item needs.
- **Migration `20261120_100000_golive_offers_verify`:** the same marks in a
  database imported before v2.9.0, plus the 11 slash redirects. Each value
  changes only where it is still exactly as v2.8.1 shipped it, so dashboard
  edits are kept and named in the build log; a second run changes nothing.
- **Checks after every build** (`scripts/check-after-build.mjs`, also
  `npm run qa:built`): every one of the 770 old addresses
  (`docs/seo/old-urls.txt`) must land in one redirect with no 404; every page
  in the sitemap, plus the Privacy Policy and Terms, must answer 200, carry no
  `[VERIFY]` or "to be confirmed" wording and no words of a switched-off
  offer, have its canonical on www, and link only to addresses that answer 200
  directly; GA4 or the Meta Pixel may only be switched on once the Privacy
  Policy stops saying "only the cookies necessary". Dashboard photos
  (`/api/media/file/...`) that do not answer during the build are a warning,
  never a failure. A reminder prints until `GO_LIVE.legalApproved` is filled in.
- `npm run qa:golive`: the switch on fixed dates (off, before the start, first
  and last day, after the end, combined offers, the whitening price).
- `scripts/seo/check-url-parity.mjs` and `scripts/seo/export-live-site.sh`
  (curl and perl only): export the live site's addresses, titles,
  descriptions, canonicals and tracking codes, and compare them with the new
  site. Results: `docs/SEO-URL-PARITY.md`, `docs/seo/url-parity-2026-11-20.csv`.
- **Docs:** `docs/CLIENT-GUIDE.md` rewritten for the practice (photos, wording,
  undo, the blog, enquiries, what to ask GYA, the AHPRA rules) with new
  screenshots, and `docs/Tooth-n-Care-Website-Guide.pdf` (replaces
  `CLIENT-GUIDE.pdf`); `docs/HANDOVER-STEPS-FOR-GYA.md`;
  `docs/CHROME-DASHBOARD-CHECK.md`; `docs/GO-LIVE.md` updated.
- `qa:banned` fails on a placeholder email address.

### Changed

- **Editors can no longer** change a page's address, hide a page from Google,
  change the enquiry recipients or switch the whole site to noindex (GYA only,
  in the dashboard and on the server). The SEO tab shows "Changing a page's
  address can affect Google rankings. Please ask GYA."
- **Enquiry recipients:** the made-up SmileOX intake address is gone from the
  compiled fallback, `content/site-settings.json`, `.env.example` and (by the
  migration) the database. Enquiries go to reception and
  rowayne@gyaclients.com until the real address is added in Site Settings, and
  the form never emails an address that looks like a placeholder.
- Site Settings explains where opening hours and health funds are changed.
- Upload boxes accept iPhone photos and say that large photos are made smaller.

### Not changed

- No price, offer wording or legal wording was edited; hidden items come back
  word for word.
- Next.js stays on 16.4.4 in this release. 16.4.5 (3 November 2026) fixes
  seven advisories, mostly in `use cache` and the image optimiser (this site
  uses neither) and one about HttpOnly cookies on Edge routes. Recommended as
  its own small release after go-live, with a full test.

## [2.8.1] - 2026-11-19

Christine's email of 19 November 2026. Update to the existing repository
(started from `ca579ba`, v2.8.0, which is on main and live on the preview).

### Changed

- **Mursal**, not Mursel (Christine's spelling fix), in the Team list
  (`content/team.json`) and so on the support team card. Historical records
  (earlier CHANGELOG entries, the v2.7.0 migration data) keep the old spelling
  as they were.
- **Dr Dimple is on the website**: `DR_DIMPLE.show = true` in
  `src/team.config.ts`. Her card is on Our Team after Dr Rav and her slide is
  04/ in the homepage slider (Zoe 05/), with the D monogram. Her role is
  "Dentist": `DR_DIMPLE.specialistOrthodontics` stays false until the practice
  confirms specialist registration in Orthodontics, as "orthodontist" is a
  protected title. No "orthodontist" or "orthodontics" on her card.
- **Our Team intro** now reads "Four dentists, an oral health therapist and a
  support team who will actually remember you between visits." It appears
  only on Our Team.
- The confirmed specialist version now says **"Specialist Orthodontist"** on
  her card (was "Orthodontist"), and the intro "Three dentists, a specialist
  orthodontist, an oral health therapist and a support team ...". Built and
  checked, not shipped.
- **Share picture** (shown when a link is posted on Facebook, Messages and
  the like): the shopfront photo without the NOW OPEN A-frame (pack photo 33),
  cropped to 1200 x 630, `/images/img-b0fc5965f7.jpg`. JPEG rather than WebP, so every
  app that shows link previews can read it. It is now the site default
  (`src/site.config.ts`, `src/dashboard/brand.ts`) and the picture on Areas We
  Serve and the ten suburb pages, including their structured data. The old
  picture (`img-0451df991a.webp`) is removed.
- **Contact:** the "[VERIFY] form endpoint not yet connected - submissions are
  disabled until a secure destination is confirmed." note under the form is
  gone. The form is connected: it posts to `/api/enquiry`, which saves every
  enquiry in the dashboard and emails it through SMTP2GO. Sending a real test
  enquiry stays on the go-live checklist.

### Not changed, waiting on the practice

- The other seven `[VERIFY]` notes (Offers twice, Teeth Whitening, FAQ,
  Privacy Policy twice, Terms) stay on the pages: they need prices, a yes or
  no on Invisalign, and the practice's approval of legal wording. Each is
  listed with its exact text and the question to ask in `docs/GO-LIVE.md`,
  section 7a (new: go-live blockers).

### Dashboard (migration, additive)

- `20261119_090000_dimple_mursal_share_image`: renames the Team list entry
  only if it still says "Mursel"; changes the share picture on each of the 11
  pages only where it is still the old one and none was chosen in the
  dashboard (and in the structured data only where the old address is still
  there); removes the Contact note only where the wording is still exactly as
  shipped. Anything else is left alone, and pages still naming the old
  picture are listed in the build log.

### Also

- `scripts/qa-allow.json`: the Dr Dimple switch wording is recorded as
  reviewed (it only shows a specialist title once confirmed; `qa:roles`
  still enforces that).
- `docs/HOW-TO-UPDATE.md`, `README-CMS.md`: Dr Dimple shown, waiting list and
  `[VERIFY]` list updated.

## [2.8.0] - 2026-11-17

Christine's emails of 13 to 16 November 2026, and the practice photos she sent
on 17 November. Update to the existing repository (started from `a48295294c25`,
v2.7.1).

### Changed

- **Support team, one list.** `SUPPORT_TEAM.layout` is now `'combined'`: one
  heading ("Our support team"), each person once, with their role under their
  name. Order: Holly and Kathryn (Patient Experience Coordinator), Jorja and
  Ton (Patient Experience and Clinical Care Coordinator), then Debbie, Mursel,
  Christine, Layeba, Malal, Tanu, Libby and Riley (Clinical Care Coordinator).
  Names unchanged. `/support-team` and `/our-team/support-team` still land on
  `#support-team`.
- **Dr Rav.** AHPRA number `DEN0002297808` (Dentist, General registration,
  from the AHPRA public register sent by Christine) now shows on her card and
  slide and in her Team list entry. Full name `Dr Ravneet Kaur Arora` stored;
  the cards still say "Dr Rav". One setting shows the full name instead:
  `PRACTITIONERS.rav.showFullName` in `src/team.config.ts` (the name fields on
  Our Team and the homepage slider are now the placeholder `{{site:ravName}}`).
  Role "Dentist" and the R monogram unchanged.
- **Practice photos.** Real photos of the practice replace stock, generic and
  archive images in 15 places on 9 pages (crop and resize only, converted to
  sRGB WebP, no colour grading, no AI, all metadata including GPS removed).
  Photos 25 (whitening box) and 28 (NOW OPEN sign) not used. Kept: the About
  reception photo, the homepage corridor photo and the dentist portraits.
  12 replaced files are removed from the repository; `img-0451df991a` stays
  (still the share image on 11 pages, see `docs/GO-LIVE.md`).

| Page | Section (slot) | Old image | New photo (from the pack) | File |
| --- | --- | --- | --- | --- |
| Home | 04-know-us (image-1) | `img-3d8678d4cd`, Smile With Confidence corridor (archive) | 21-entry-niche-plants | `img-64aeb84e1c`, 1152 x 648 |
| Home | 04-know-us (image-3) | `img-d7321cde74`, archive reception photo, a near duplicate of the hero on the same page | 33-exterior-shopfront-sign | `img-6d8feac066`, 1200 x 800 |
| Home | 04-know-us (image-4) | `img-bffd1ee4e3`, archive treatment room photo | 03-imaging-room-opg | `img-ff656f6ae4`, 1200 x 675 |
| Home | 04-know-us (image-6) | `img-206de2913e`, stock photo of another clinic | 07-waiting-area-window-1 | `img-8b2603dcae`, 1200 x 675 |
| New Patients | 02-top (image-1) | `img-93537bced9`, archive reception photo, a near duplicate of Getting here on the same page | 09-waiting-area-window-2 | `img-7a2e097922`, 1600 x 900 |
| Nervous Patients | 04-your-pace (image-1) | `img-0353d19136`, staff with a patient (no written approval on file) | 20-waiting-window-seat | `img-c23038ef65`, 810 x 648 |
| Offers | 02-top (image-1) | `img-fe3d21e711`, stock photo (Unsplash) | 26-reception-fiddle-leaf | `img-0f78085cc7`, 1600 x 900 |
| Our Technology | 04-fewer-visits-clearer-answers (image-1) | `img-1f7cba5cc5`, a person at the X-ray unit (no written approval on file) | 03-imaging-room-opg | `img-6d6f276c76`, 1176 x 941 |
| Contact | 02-contact (image-1) | `img-ea37d4d5c9`, archive reception detail | 33-exterior-shopfront-sign | `img-6d8feac066`, 1200 x 800 |
| Envision Your Smile | 02-top (image-1) | `img-0a16f6b55c`, Smile With Confidence corridor (archive) | 01-corridor-glass-doors | `img-ae666fff90`, 1600 x 900 |
| Dentist Tenambit | 05-treatments (image-4) | `img-a23f5c341d`, Smile With Confidence corridor (archive) | 05-treatment-room-1 | `img-362db70deb`, 1200 x 675 |
| Our Clinic | 02-top (image-1) | `img-0451df991a`, shopfront with the NOW OPEN A-frame | 19-waiting-plants-couch | `img-fd60f4158f`, 1152 x 648 |
| Our Clinic | 04-a-few-corners-of-the-practice (image-1) | `img-2b063f35d5`, archive reception photo | 22-reception-desk-plants-2 | `img-510487387a`, 1152 x 648 |
| Our Clinic | 04-a-few-corners-of-the-practice (image-4) | `img-fbc10a1b5d`, Smile With Confidence corridor (archive) | 02-coffee-bar-cup | `img-d8b59c77ac`, 1200 x 675 |
| Our Clinic | 04-a-few-corners-of-the-practice (image-6) | `img-dc466c7abb`, archive treatment room photo | 34-treatment-room-2 | `img-48e611c9ec`, 1200 x 675 |

- Our Clinic: the "[VERIFY] a professional photo shoot is still recommended"
  note under the photos is gone, now the photos are the practice's own.
- `DEFAULTS.siteUrl` is `https://www.toothncare.com.au` (www is the main
  address at go live). `NEXT_PUBLIC_SERVER_URL` still overrides it.
- The homepage team slider no longer points at photos on the old website as a
  fallback (`data-fb`); those addresses stop working at the switch.

### Added (second commit)

- **Dr Dimple, ready and hidden.** A card on Our Team (after Dr Rav) and a
  slide in the homepage slider (after Dr Rav; Zoe becomes 05/), with a D
  monogram. One switch: `DR_DIMPLE.show` in `src/team.config.ts` (false).
  `DR_DIMPLE.specialistOrthodontics` (false) makes her role "Orthodontist"
  only once specialist registration in Orthodontics is confirmed; otherwise
  "Dentist". Placeholders `{{site:dimpleCard}}`, `{{site:dimpleSlide}}`,
  `{{site:zoeSlideNum}}`.
- **Our Team intro counts the team** (`{{site:teamIntroLead}}`):
  - today: "Three dentists, an oral health therapist and a support team who
    will actually remember you between visits."
  - Dr Dimple shown as a dentist: "Four dentists, an oral health therapist and
    a support team ..."
  - Dr Dimple shown as a confirmed specialist: "Three dentists, a specialist
    orthodontist, an oral health therapist and a support team ..."
- **Team photo colour treatment, by CSS** (`public/styles/common.css`): a soft
  teal wash from the top corner and a darker base on support team photos and
  on the Dr Rav and Dr Dimple cards once a photo is added. The photo files are
  never changed, so anything uploaded in the dashboard matches.
- **Photo help in the dashboard** (`src/dashboard/ui/TeamPhotoHelp.tsx`): on
  the Team screen, and next to the photo when a team photo is clicked in the
  page editor: landscape 4:3, at least 800 x 600, head and shoulders, plain
  background, "the colour treatment is added automatically".
- **Team screen:** the role line box shows, in grey, the wording the website
  will use; an **On website** switch hides someone without removing them.
- **Old suburb folders redirect** (42 rules): `/<suburb>/<page>.htm` for the
  31 service pages in all 21 old suburb folders goes where the top level page
  goes (`/maitland/dental-implants.htm` to `/dental-implants`); each folder
  itself goes to its suburb page, or `/areas-we-serve`.
- `docs/GO-LIVE.md`: DNS findings, the switch step by step, what moves with
  the domain, old address coverage, SMTP2GO, before and after checklists.
- `docs/CLIENT-GUIDE.md` and `docs/CLIENT-GUIDE.pdf`: a two page guide for the
  practice, with screenshots.
- `npm run qa:roles` also fails on "orthodontist" anywhere on the site while
  Dr Dimple is hidden or unconfirmed (the general FAQ question "Should my
  seven-year-old see an orthodontist?" is allowed).

### Dashboard (migrations, additive)

- `20261117_090000_practice_photos`: each of the 15 photo slots, only where it
  still holds the shipped photo and none was chosen in the dashboard; the
  description and stored size only where still the old ones.
- `20261117_100000_team_dimple_redirects`: the layout and wording changes
  above, one piece at a time and only where unchanged; Kathryn moves above
  Jorja only if Jorja is still straight before her; Dr Rav's Team list entry
  gets her full name and number only if it has none; the 42 redirects only
  where that old address has none. Anything changed in the dashboard is left
  alone and named in the build log.

## [2.7.1] - 2026-11-13

### Added (second commit)

- A favicon: the round tooth mark from the Tooth n Care logo, redrawn as a
  vector from the logo file so it stays sharp at every size, in the site's
  aqua with a slightly bolder outline so it reads at browser tab size.
  - `public/icon.svg` (modern browsers), `public/favicon.ico` (16, 32 and
    48px, older browsers and Google results), `public/apple-touch-icon.png`
    (180px, square, for iPhone and iPad home screens), `public/icon-192.png`
    and `public/icon-512.png` with `public/site.webmanifest` (Android).
  - Declared in `src/app/(frontend)/layout.tsx`, so every page and blog post
    gets it.
- The dashboard uses the same icon in its browser tab and in the Google
  preview on the SEO panel (`src/dashboard/brand.ts`; it was the wide logo).

## [2.7.0] - 2026-11-11

Changes from the practice on 11 November 2026 (Christine, three emails). Ships
together with 2.6.0.

### Changed

- Our Team intro: "Three dentists, an oral health therapist and a support team
  who will actually remember you between visits." The hygienist is leaving, so
  the second oral health team slot (`oralHealth2`) is gone from
  `src/team.config.ts`; the sentence is worked out from the one title left.
  Nothing else on the site named the hygienist as a person (checked on every
  page).
- Zoe's title stays "Oral Health Therapist", now confirmed by Nish.
- `/support-team` and `/our-team/support-team` now land on the new support
  team section (`/our-team#support-team`).

### Added (second commit)

- Dr Rav, the third dentist, on Our Team (between Dr Nav and Zoe) and in the
  homepage team slider (slide 3 of 4), as "Dr Rav", "Dentist". No bio,
  profile page or profile link yet. The photo spot shows the letter R until a
  photo is uploaded in the page editor (a transparent placeholder,
  `public/images/img-52e7b1f5ba.webp`, sits over the letter). AHPRA line ready
  (`rav` in `src/team.config.ts`), empty for now.
- A support team section on Our Team, under Nish's headings: Patient
  Experience Coordinators (Holly, Jorja, Kathryn, Ton) and Clinical Care
  Coordinators (Jorja, Ton, Debbie, Mursel, Christine, Layeba, Malal, Tanu,
  Libby, Riley). First names only, a card each with the first letter where a
  photo will go. Rows are centred, so a short last row sits in the middle.
  Built from the Team list by `src/lib/supportTeam.ts` into the placeholder
  `{{site:supportTeam}}`.
- A second layout for it, one combined grid with each person's role line;
  switch with `SUPPORT_TEAM.layout` in `src/team.config.ts`.
- A **Team** screen in the dashboard (`/admin/team`): add, rename, regroup,
  reorder, remove people and choose their photo. The dentists and Zoe stay on
  the Our Team page, linked from there. The Team list can now be edited and
  deleted from by the practice, and has three new fields: Patient Experience
  Coordinator, Clinical Care Coordinator and an optional role line.
- `npm run qa:roles` (now `scripts/qa-roles.ts`) also fails if "hygienist"
  would appear as a member of the team, in anything `src/team.config.ts` fills
  in or in the Team list.

### Not changed

- The registration numbers sent on 11 November are Medicare provider numbers,
  not AHPRA numbers. They are not anywhere in the repository, the content or
  the dashboard; every `ahpraNumber` stays empty.
- No photo changes. The About Us "Who we are" photo in Christine's screenshot
  is the one 2.6.0 already replaces with the reception photo.

### Database

- Migration `20261111_100000_team_support_fields` adds the three Team list
  fields.
- Migration `20261111_110000_team_roster_and_headings`, with its data in
  `src/sitekit/data/release-2-7-0.ts`: replaces the Our Team cards and the
  homepage slider only where they are still exactly as shipped, adds the
  support team section after the cards once (only if the page layout is still
  the shipped one), adds Dr Rav and the support team to the Team list unless
  someone of that name is already there, and points the two redirects at the
  section where they still go to /our-team. Anything skipped is named in the
  build log. Undoing it removes only what it added.

## [2.6.0] - 2026-11-11

Asked for by the practice on 11 November 2026 (Christine).

### Changed

- About Us (Our story) and New Patients (Getting here): the "Smile With
  Confidence" sign photo is replaced by the reception photo the practice sent
  (the lit Tooth n Care sign, the front desk with the tooth logo, and the
  treatment room corridor beyond). Cropped from the 1672 x 941 original to
  each slot's shape, with the whole sign and logo in frame:
  - About Us: `public/images/img-e78e6ffb10.webp`, 1176 x 941 (5:4; the slot
    shows it 5:4 on desktop and 16:10 on phones and tablets).
  - New Patients: `public/images/img-3d49338cd8.webp`, 1672 x 637 (21:8).
  - Description on both: "Tooth n Care reception, with the lit Tooth n Care
    sign above the front desk and the treatment room corridor beyond".
- The homepage About photo (v2.4.0) is unchanged.

### Removed

- `public/images/img-d7098759b1.webp` (the old sign photo). No page uses it
  any more.

### Database

- Migration `20261111_090000_about_reception_photo` makes the same swap in
  the dashboard, only where the photo is still the old one and none has been
  chosen there, and the description only where it is still the old one. A
  slot already changed in the dashboard is left alone and named in the build
  log. Undoing it restores the old file name, so undo it together with the
  code.

## [2.5.0] - 2026-11-06

Getting ready for the practice's confirmation of the oral health team's role
titles and everyone's AHPRA registration numbers (Christine, 5 November).
Nothing visible changes yet, apart from the three "[VERIFY reg. no.]" markers.

### Added (second commit)

- `src/team.config.ts`: the one place for role titles and AHPRA details. It
  holds the oral health team's shared heading, and for Dr Nish, Dr Nav, Zoe and
  the second oral health team member (name to come): name, role title, AHPRA
  number and division. The numbers are empty, marked TODO. The file lists the
  Dental Board of Australia divisions for reference.
- Placeholders in the pages instead of typed role titles, 30 spots on 7 pages:
  the Our Team card, intro and Google description; Zoe's profile (heading,
  intro, credential line, photo description, Google title and description,
  structured data); the related page cards on Dr Nish's and Dr Nav's
  profiles; the FAQ and Check-ups answers that name Zoe's role, including the
  FAQ version Google reads.
- An "AHPRA Reg. No." line on every team card (Our Team and the homepage team
  slider) and on each profile's credential line. While a number is empty it
  renders nothing at all. Styled small and grey (`.ahpra-reg` in
  `public/styles/common.css`).
- Each profile's Person structured data gets an AHPRA `identifier` only when a
  number is filled in (`src/lib/jsonld.ts`).
- Google titles and descriptions can now hold `{{site:...}}` placeholders
  (`src/app/(frontend)/[[...slug]]/page.tsx`).
- The dashboard shows the new placeholders as shaded words, like the phone
  number, and in forms as `{zoe-role}` and so on (`src/dashboard/util.ts`); an
  empty AHPRA placeholder is hidden in the editor (`src/dashboard/render.ts`).
- `npm run qa:roles` (`scripts/qa-roles.mjs`), part of `npm run qa`: fails if a
  role title or a registration placeholder is typed into a page again.
- A malformed AHPRA number, or a title with quotes or angle brackets, stops the
  build with a message naming the line to fix.

### Removed

- The "[VERIFY reg. no.]" markers on Dr Nish's, Dr Nav's and Zoe's profiles.
  The line now reads "..., registered with AHPRA" and gets the number once it
  is filled in.

### Database

- Migration `20261106_090000_role_titles_and_ahpra` makes the same 30 changes
  in the dashboard, each only where the wording is still exactly the old
  wording, and names any spot that was reworded in the dashboard in the build
  log. Data: `src/sitekit/data/release-2-5-0.ts`.

## [2.4.0] - 2026-11-05

Changes the practice asked for on 5 November 2026 (Christine).

### Changed

- Homepage About Us ("We're here to care"): the Smile With Confidence sign
  photo is replaced by the treatment room corridor photo the practice sent.
  The supplied image had a neon frame, glow wave, logo and tooth icon baked
  in; it is cropped to the photo inside the frame (770 x 616, the slot's 5:4
  shape) as `public/images/img-1b9897ccd3.webp`, with the description
  "Tooth n Care treatment room corridor, with numbered rooms and teal wave
  glass panels". The old photo is still used on About (Our story) and New
  Patients (Getting here), so it stays there and the file is kept.
- Our Team: with three cards in a two column grid, the third card sat alone
  with a gap beside it. An odd last card is now centred under the pair above
  it on screens wider than 900px (`public/styles/common.css`). Phones and
  tablets show one card per row as before.

### Removed

- The dental assistant removed in 2.3.0: her photo file
  (`public/images/img-fe35fabe7c.webp`), her entry in the fallback team list
  used for a first import (`docs/build-notes/team-initial.json`), the
  photo's line in `docs/build-notes/remote-map.json`, and the old Support
  Team page from the dashboard's Team group. The redirects from
  `/support-team` and `/our-team/support-team` to `/our-team` added in 2.3.0
  stay.

### Added (second commit)

- `BUILD_WITHOUT_DB=1 npm run build` builds from the content files without
  touching the database, even when a local `.env` points at it. Used by
  `update-and-deploy.sh` for its check build. Vercel never sets it.
- `.vercel` in `.gitignore`, so a folder linked with the Vercel CLI is never
  committed.
- A TODO in `src/sitekit/collections/Team.ts`: names and photos are pending
  from the practice (Nish for names and spelling, Christine for photos).

### Database

- Migration `20261105_090000_home_about_photo` makes the homepage photo
  change in the dashboard, only where the photo is still the one the site
  shipped with, and updates the description only if it is still the old
  one. It also names in the build log any section that still uses the removed
  team photo.

## [2.3.0] - 2026-11-04

Changes the practice asked for on 4 November 2026.

### Changed

- Penny (Penelope Phanmani) has left the practice and is off the website: her
  slide in the homepage team slider (now Dr Nish, Dr Nav and Zoe), her card on
  Our Team, the Support Team page, the sentence about her on the ten suburb
  pages, and "penny" in the homepage search words.
- The Support Team page is gone. `/support-team` and `/our-team/support-team`
  now redirect to `/our-team`. The Support Team card on the Dr Nish and Dr Nav
  pages is now Meet the Team, and the HTML sitemap no longer lists it.
- Our Team intro now reads "Three dentists, an oral health therapist, a
  hygienist and a support team who will actually remember you between visits."
- Directions say "near Your Discount Chemist and Australia Post" and no longer
  mention the hair salon: Contact (Getting here), New Patients (Getting here)
  and the FAQ answer to "Where exactly are you?", including the version Google
  reads. Parking, public transport and accessibility lines are unchanged.

### Database

- Migration `20261104_100000_team_and_directions` makes the same changes in
  the dashboard. A section is replaced only if it is still exactly as the site
  shipped it; if it was changed in the dashboard, only the words this release
  changes are updated where they are still the old words, and anything else is
  left alone and named in the build log. The Support Team page and its Team
  entry are deleted and the two redirects are added.

### Still to come

- Names and roles for the other dentist, the hygienist and the assistants,
  from the practice. They go on Our Team as name cards until there are photos.

## [2.2.0] - 2026-11-04

### Fixed

- The practice's own photos are back. The September port could not download
  the photos the approved r20 build loaded from imgur, Unsplash and an image
  CDN, and showed clinic photographs in their place without saying so (44
  photo addresses had been pointed at 16 local files). Affected: the four team
  portraits on the homepage, Our Team and the profile pages, about 30
  treatment photos used in the menu and service tiles on every page, the
  homepage search thumbnails, the background photo behind the page banners,
  and the share and schema images. All 49 originals now ship in
  `public/images` as WebP, each in the spot r20 used it: 229 photo fields,
  15 structured data blocks, 11 share images, 28 search thumbnails and 59
  stylesheets.
- The default share image is the real shopfront photo.
- Import pictures into the Media Library gives every photo the description
  the website uses for it (search for "Nish" now finds his portrait), and
  relabels photos imported earlier with the generic description.

### Database

- Migration `20261104_090000_restore_original_photos` updates the dashboard's
  built in photo paths to the originals, only where they are still the old
  ones. A photo chosen in the dashboard, and every word, is left alone. On an
  empty database it does nothing.

## [2.1.0] - 2026-11-03

The client dashboard is now the GYA standard dashboard, the same one as
Coastal Dental and Precision Dental. The website itself is unchanged: every
page renders exactly as before.

### Added (second commit)

- The standard dashboard at `/admin`: branded sign in page, dark sidebar
  (Dashboard, Pages, Blog Posts, Media Library, Team, Enquiries, SEO, Site
  Settings, Redirects, Users), and a home screen with the publish status,
  quick actions, latest enquiries and recent edits.
- The visual page editor. The page is shown exactly as it looks on the
  website, at desktop width or in a phone frame. Click any words to change
  them in place, click any photo to replace it (from the library or by
  uploading), and use the panel on the right for the selected item, every
  photo on the page with its description, the page's SEO, and its sections
  (drag to reorder, hide or show, or open one as a form). Save changes, then
  Publish website.
- The footer's plain words, including the opening hours, can be changed from
  any page. The menu, and anything holding the phone, email or address, stay
  locked: those details come from Site Settings.
- Blog post editor with headings, lists, quotes, links and photos, a featured
  photo, category, author, date, summary and SEO, plus Publish, Unpublish and
  Delete. The AHPRA reminder sits at the top.
- Users screen with temporary passwords. A new user chooses their own password
  at first sign in.
- Notes on each enquiry.
- GA4 and Meta Pixel IDs in Site Settings now switch tracking on. The default
  share image, default title and description, and the hide the whole site
  switch now take effect.
- `npm run qa:editor`: all 59 pages render byte for byte the same in the editor
  as on the website once the editor's markers are taken out.

### Changed

- Payload's own screens moved to `/cms`, for GYA administrators only. Editors
  who open it are refused.
- The first login is made on the dashboard's sign in page while
  `ALLOW_FIRST_USER=true`. Payload's create first user screen stays closed.
- Blog posts are stored as clean HTML instead of Payload's rich text format.
  This removed the rich text editor and with it three of the four open
  security advisories. Existing rich text columns are kept, not dropped.
- Pages hidden from Google are left out of the sitemap.
- Site Settings shows only the details the website actually uses.

### Database

- Migration `20261103_102912_client_dashboard` adds the post body, enquiry
  notes and the must change password flag. It runs on the next deploy.

## [2.0.1] - 2026-11-03

Fixes three problems in 2.0.0 that would have shown up on the first real
deployment, and moves to supported, patched versions of Next.js and Payload.
The pages are unchanged: all 59 have the same markup and head tags as 2.0.0.

### Fixed

- Connecting an empty database took the whole site down. The build pulled
  nothing out of it and wrote an empty list of known pages, so every page
  answered 404 and the homepage hung. The build now leaves the repository files
  alone until **Import website content** has been pressed, the list of known
  pages comes from the page files on disk, and `src/proxy.ts` lets requests
  through if that list is ever empty.
- Anyone could register the first administrator on a fresh deployment. The
  first user screen and its API now answer only while `ALLOW_FIRST_USER=true`
  is set, the first account is always an administrator, and any other attempt
  to create a user without an administrator login is refused.
- **Import website content** skipped the team and the search engine defaults.
  The button and `npm run seed` now share one import routine.

### Changed

- Next.js 15.4.11 to 16.4.4, React 19.2.9, Payload 3.92.1 and sharp 0.35.5.
  15.4.11 had critical advisories, and Payload does not support the patched
  15.5 releases. `src/middleware.ts` is now `src/proxy.ts`, as Next.js 16
  expects.
- Added `vercel.json` so Vercel builds this as Next.js even though the project
  was first set up for the static site.
- The build stops with a clear message if `DATABASE_URL` is set without a
  `PAYLOAD_SECRET` of at least 32 characters.
- Targets the `toothncaresep10` repository and Vercel project, the 10 September
  static build this was ported from. Checked page by page: the wording matches
  on all 59 pages apart from the documented differences, and all 75 redirects
  carry over.
- README: Vercel settings, the branch first rollout, the one-off
  `ALLOW_FIRST_USER` step, and the advisories still open in the rich text
  editor.

## [2.0.0] - 2026-09-28

Ported the approved static build to the GYA Site Kit and added the client
dashboard. The design, wording and addresses are unchanged.

### Added (second commit)

- Payload CMS dashboard at `/admin`, on Neon Postgres with pictures on Vercel
  Blob. Fixed menu, plain language labels, the practice's own colours.
- Publish website button, wired to a Vercel deploy hook, with a notice on the
  Dashboard when there are changes waiting.
- Pages open as collapsed, clearly named sections that can be reordered by
  dragging, hidden without being deleted, and edited item by item. 612 sections
  and 6,425 editable items across 59 pages.
- Media Library. Uploads are converted to WebP and capped at 2400px. Replacing
  a picture updates every page that uses it.
- Blog Posts with drafts, scheduling, categories, rich text and their own search
  engine settings. `/blog`, the sitemap entries, the Article markup and the
  footer link appear once the first post is published.
- Team, Enquiries with a spreadsheet download, Redirects and Users.
- Site Settings: practice details, hours, booking link, socials, health funds,
  tracking IDs and the feature flags. Values are written into the pages as
  tokens, so changing one here changes all 59 pages.
- SEO per page and per post: title, description, sharing picture, canonical, a
  noindex switch, character counters and a Google style preview.
- Roles. An editor from the practice does not see Users, Redirects or the
  tracking IDs.
- AHPRA reminder at the top of the page, blog and team editors.
- The enquiry form on `/contact` now works: honeypot, a timing check,
  server side validation, SMTP2GO relay, and every submission recorded under
  Enquiries whether or not the email got through.
- Sticky Call and Book Online bar on phones.
- Blog, mobile and enquiry form stylesheets, loaded after the page styles.

### Changed

- All 42 photographs now ship in the repository as compressed WebP. No page
  loads a picture from anyone else's server.
- Page weight is down from 600KB to 1.2MB of HTML to about 140KB, 26KB over the
  wire, with the stylesheets and pictures cached across the site.
- Every em dash is now a comma or a spaced hyphen. No wording changed.
- The 404 page moved to `/page-not-found`, because `404` is a reserved route
  name. Unknown addresses still return a real 404 and show the practice's page.
- Structured data, canonicals and `og:` tags are built from the configured site
  address rather than hard coded to the staging domain.

### Fixed

- Duplicate `<link rel="canonical">` and a second `og:` block pointing at the
  homepage, on 47 interior pages.
- A stray `</div>` with no opening tag, on 11 location pages.
- Missing `og:image`. All 59 pages now have an absolute one.
- `sitemap.html` listed "Envision Your Smile" in its header menu but not its
  footer, the opposite of every other page.
- An inline `grid-template-columns` outranked the mobile media queries on 19
  pages, which made them scroll sideways on a phone.
- Tap targets under 44px in the top bar, breadcrumbs, footer, accordions and
  carousel dots.
- Form fields under 16px, which made iOS zoom in on the contact form.

### Removed

- The before and after sliders on the homepage and `/envision-your-smile`. Their
  images were hosted on a CDN with no local copy, and they are simulated
  outcomes, which AHPRA's advertising guidance treats as misleading. The slots
  are wired to the Media Library, so the band returns as soon as real images
  are put in.
- The hotlink retry script, which had nothing left to retry.

## [1.20.0] - 2026-09

- r20. Shopfront cover photo on the eleven service area pages.

## [1.19.0] - 2026-09

- r19. Treatments section rebuilt as image cards with a gradient.

## [1.18.0] - 2026-09

- r18. Ten suburb location pages, the Areas We Serve hub, and a site wide
  footer, navigation and sitemap pass.
