# Going live on toothncare.com.au

Written 17 November 2026 for v2.8.0, updated 20 November 2026 for v2.9.0
(the go-live check) and v2.9.1. Nothing here has been changed at the domain,
the DNS host or Vercel: this is the plan for the switch.

- **Client approval:** Christine confirmed on 20 Nov 2026 that the practice is
  happy to go ahead (Rowayne, 11:01 AM, on the existing handover).
- **Launch date: not confirmed** (as of 8 Dec 2026). Monday 23 Nov 2026 was
  proposed (about 8 hours of process and checks, per Rowayne to Christine,
  20 Nov, 2:06 PM), but Nish's reviews of 21 Nov, 2 Dec and 7 Dec came first.
  Ask the practice when they would like to go live (section 7g).
- This is a status update only: nothing here asks for the site to be published
  or for logins to be created.
- **18 Dec 2026: the domain is live on the new site.** `www.toothncare.com.au`
  and `toothncare.com.au` both serve the Vercel project (v2.12.9 at the time of
  writing). What that changed, and what is still open, is in "The live domain,
  18 Dec 2026 (v2.12.11)" below. Sections 1 to 5 are kept as the record of the
  plan.

## 0. Where v2.9.0 leaves things (20 November 2026)

- **Dashboard:** every Editor and Admin check passed on a local copy of the
  production build with a database made from the migrations alone (results in
  `docs/VERIFICATION.md` section 19). Fixed on the way: photo uploads with Vercel
  Blob (two database columns were missing, so the Media Library failed with
  Blob switched on), large phone photos, iPhone photos, deleting a photo that is
  still in use, and the Editor role (page addresses, hiding a page from Google,
  enquiry recipients and the whole-site noindex switch are now GYA only).
  Still to check on Vercel itself: `docs/CHROME-DASHBOARD-CHECK.md`.
- **Old addresses:** all 770 known addresses land on a working page in one
  redirect, no chains, no 404s. The build now stops if that changes.
  `docs/SEO-URL-PARITY.md`.
- **[VERIFY] notes and offers:** the go-live switch (`src/golive.config.ts`,
  section 7a) keeps every `[VERIFY]` note and every offer without a confirmed
  period off the public pages. Nothing in the wording was changed: the words
  are still in the dashboard, outlined, and come back when the switch says so.
- **Handover:** logins are created only after the switch, by
  `docs/HANDOVER-STEPS-FOR-GYA.md`. The practice guide is
  `docs/Tooth-n-Care-Website-Guide.pdf`.
- **Privacy Policy and Terms:** treated as approved with the whole site
  (Christine, 20 Nov 2026; both pages were on the preview she reviewed, linked
  from every page's footer). `GO_LIVE.legalApproved` records it. GYA has asked
  her to confirm in one line that the approval includes those two pages.
- **Before the launch date:** the rest of section 7.

## 1. Where things are today

Looked up on 17 November 2026 through public DNS. Every answer came from
`162.241.153.127`, the server that hosts the old website.

| What | Record | Value today |
| --- | --- | --- |
| Nameservers (who hosts the DNS) | NS | `ns1.webpulsesolution.org`, `ns2.webpulsesolution.org` |
| Zone last changed | SOA serial | `2026111401` (14 November 2026) |
| Bare domain | A `toothncare.com.au` | `162.241.153.127` (the old site, a Bluehost server run by Webpulse) |
| www | CNAME `www` | `toothncare.com.au` |
| mail | CNAME `mail` | `toothncare.com.au` |
| Email | MX | Google Workspace: `1 aspmx.l.google.com`, `5 alt1.aspmx.l.google.com`, `5 alt2.aspmx.l.google.com`, `10 alt3.aspmx.l.google.com`, `10 alt4.aspmx.l.google.com` |
| SPF | TXT `toothncare.com.au` | `v=spf1 ip4:162.241.153.127 +a +mx +ip4:162.215.209.64 ~all` |
| DKIM (old server) | TXT `default._domainkey` | a cPanel key (`v=DKIM1; k=rsa; p=MIIBIjAN...AQAB;`) |
| DKIM (Google) | TXT `google._domainkey` | none |
| DMARC | TXT `_dmarc` | none |
| IPv6 | AAAA | none |
| CAA | CAA | none (so Vercel can issue the certificate) |

**Who hosts the DNS:** Webpulse (Webpulse Solution), through their nameservers.
The records are changed in Webpulse's control panel (cPanel, Zone Editor), or
by Webpulse on request. **Still needed from Nish:** that login, or the
registrar login for the domain so we can see who controls the nameservers.

**Email:** the practice's email runs on Google Workspace and does not depend on
the website. The switch only touches the `A` record for the bare domain and the
`www` record; the email records stay exactly as they are.

## 2. www or the bare domain

The old site uses `https://www.toothncare.com.au` as its address (its pages
and sitemap say www, and Google lists it that way). So:

- **Main address:** `https://www.toothncare.com.au`
- `https://toothncare.com.au` sends a **308 permanent redirect** to www.

This keeps the site on the address Google already knows.

## 3. The switch, step by step

### The day before

1. In Webpulse's Zone Editor, lower the TTL on the `A` record for
   `toothncare.com.au` and on the `www` CNAME to **300** seconds (they are
   14400 today, four hours). This makes the change, and any roll back, take
   minutes rather than hours.
2. Keep the old hosting account active for at least 30 days after the switch.

### In Vercel (project `toothncaresep10`)

1. **Settings, Domains, Add**: `www.toothncare.com.au`. Then add
   `toothncare.com.au`, and when Vercel asks, choose **Redirect to
   www.toothncare.com.au** with **308**. Make www the primary domain.
2. Vercel then shows the exact records it wants for each. Use the values it
   shows. At the time of writing they are normally:

| Host | Type | Value | TTL |
| --- | --- | --- | --- |
| `toothncare.com.au` (`@`) | A | `76.76.21.21` (or the IP Vercel shows) | 300 |
| `www` | CNAME | `cname.vercel-dns.com` (or the value Vercel shows) | 300 |

3. **Settings, Environment Variables, Production**: set
   `NEXT_PUBLIC_SERVER_URL` to `https://www.toothncare.com.au` (no trailing
   slash). This is the one setting that moves canonicals, the sitemap,
   robots.txt, `og:` tags and the structured data to the live address.
   Then **Redeploy** the latest production deployment.

### At Webpulse (DNS)

1. **Change** the `A` record for `toothncare.com.au` from `162.241.153.127` to
   the Vercel IP.
2. **Change** the `www` CNAME from `toothncare.com.au` to the Vercel value.
3. **Change** the `mail` CNAME to an `A` record pointing at `162.241.153.127`
   (only if anything still uses `mail.toothncare.com.au`, such as an old
   webmail bookmark). Today it follows the bare domain, so without this it
   would start pointing at Vercel.
4. **Add** the SMTP2GO records (section 6).
5. **Keep, untouched:** all five MX records, the SPF TXT record, the
   `default._domainkey` TXT record, and any other TXT record (for example a
   Google site verification) that is there on the day.

Vercel issues the HTTPS certificate on its own once the records resolve,
usually within minutes.

### Rolling back

Put the `A` record back to `162.241.153.127` and the `www` CNAME back to
`toothncare.com.au`. With a 300 second TTL the old site is back within minutes.

## 4. What switches with the domain, and what does not

| Item | How it follows the domain | Checked |
| --- | --- | --- |
| Canonical tags, `og:url`, `og:image` | `siteUrl()` in `src/lib/urls.ts`: `NEXT_PUBLIC_SERVER_URL` first | local build: every canonical and `og:` address absolute |
| `sitemap.xml`, `robots.txt` (`Sitemap:` and `Host:` lines) | the same | local build |
| Structured data (`Dentist`, `Person`, FAQ) | the same; page content still holds `https://toothncare.vercel.app/...` in places, which `src/lib/jsonld.ts` rewrites at build time | no `vercel.app` address in any built page |
| Fallback when no variable is set | `DEFAULTS.siteUrl` in `src/site.config.ts`, now `https://www.toothncare.com.au` | |
| Preview and `*.vercel.app` addresses | every response on a `*.vercel.app` host carries `X-Robots-Tag: noindex, nofollow` (`next.config.mjs`), so the preview address never competes with the real one | |
| Dashboard | sign in at `https://www.toothncare.com.au/admin` after the switch. The preview address stops being accepted for saving changes once the custom domain is the production domain (it is no longer in the allowed origins in `src/payload.config.ts`) | |
| Enquiry emails | sent from `MAIL_FROM` (default `website@toothncare.com.au`) through SMTP2GO; not tied to the website address | |

Hard coded and fine to leave: `src/dashboard/brand.ts` shows
`toothncare.com.au` as a label in the dashboard; `scripts/qa-images.mjs` lists
`toothncare.vercel.app` as an allowed host.

Removed in v2.8.0: the homepage team slider pointed at photos on the old site
(`www.toothncare.com.au/uploaded-files/team/...`) as a fallback. Those
addresses would stop working at the switch, so they are gone.

## 5. Old addresses

The old site's sitemap lists 334 addresses: 44 top level pages, 21 suburb
folders, and the same 31 service pages inside each suburb folder (the sitemap
file is cut off part way through Louth Park, so the other suburb folders'
pages are not listed, but they follow the same pattern and are covered the
same way).

| Old address | Goes to | Rules |
| --- | --- | --- |
| Top level pages, such as `/dental-implants.htm`, `/meet-our-teams.htm` | the matching new page | 76 (since v2.3.0) |
| Old profile and service folders, such as `/our-team/zoe-xu`, `/services/orthodontics/clear-braces` | the matching new page | included above |
| Suburb service pages, such as `/maitland/dental-implants.htm` | the same page as the top level rule (`/dental-implants`) | 31 (v2.8.0) |
| Suburb folders, such as `/maitland/` | the suburb page (`/dentist-maitland`), or `/areas-we-serve` for suburbs without one of their own | 11 (v2.8.0) |

All 308 (permanent). Since v2.9.0, 770 addresses (the 334 in the sitemap,
the same pattern in every suburb folder, every folder with and without the
closing slash, and the addresses of earlier redirect rules;
`docs/seo/old-urls.txt`) are checked after every build: each lands on a
working page in **one** redirect, or the build stops. The 11 suburb folder
rules now also match the folder with its closing slash, which used to take
two hops. Details and the SEO team's list: `docs/SEO-URL-PARITY.md`.

Suburb folders without a page of their own (to `/areas-we-serve`):
Aberglasslyn, Gillieston Heights (`/gilleston-heights/`), Green Hills, Louth
Park, Oakhampton, Raworth, Raymond Terrace and Tarro. Bolwarra and Bolwarra
Heights go to `/dentist-lorn-bolwarra`, Beresfield and Woodberry to
`/dentist-beresfield-woodberry`, Maitland and South Maitland to
`/dentist-maitland`.

**Would show the 404 page:** old picture and file addresses
(`/uploaded-files/...`, `/images/...` from the old site, `/css/`, `/js/`) and
the old admin (`/cmadmin/`). Nothing links to them from search results that
matters; Google drops them.

## 6. Forms and SMTP2GO

The contact form posts to `/api/enquiry`, which saves the enquiry in the
dashboard (**Enquiries**) and emails it through SMTP2GO.

1. In SMTP2GO, **Sending, Verified Senders, Add Sender Domain**:
   `toothncare.com.au`. SMTP2GO then lists three CNAME records (a return path
   such as `em123456`, a DKIM key such as `s123456._domainkey`, and a tracking
   `link`). Add them at Webpulse exactly as shown and press **Verify**.
   They sit alongside the Google Workspace records and do not affect them.
2. In Vercel, Production: `SMTP2GO_API_KEY` (from SMTP2GO, **Sending, API
   Keys**), `MAIL_FROM` (for example `website@toothncare.com.au`) and
   `MAIL_TO` (comma separated, used only if Site Settings has no recipients).
3. In the dashboard, **Site Settings**, enquiry recipients (GYA only):
   `reception@toothncare.com.au` and `rowayne@gyaclients.com`. Add the
   SmileOx intake address there once the practice sends the real one. Until
   then no SmileOx address is used anywhere (v2.9.0 took the placeholder out,
   and the form never emails an address that looks like a placeholder).
   From v2.12.11 there is also a "Copied (CC)" list in the same place, and
   `MAIL_CC` in Vercel (used only when that list is empty). An address in
   both lists is emailed once, as a main recipient.
4. Send a test enquiry and check it arrives at both addresses and under
   **Enquiries**. (The "[VERIFY] form endpoint not yet connected" note under
   the form was removed in v2.8.1: the form is connected, and every enquiry is
   saved in the dashboard even if an email fails.)

## 7. Before the switch

- [x] The practice has approved the staging site (Christine, 20 Nov 2026).
- [ ] Launch date from the practice (Monday 23 Nov 2026 was proposed and
      has passed; not confirmed as of 8 Dec 2026).
- [x] Privacy Policy and Terms: approved with the whole site (Christine,
      20 Nov 2026), recorded in `GO_LIVE.legalApproved`.
- [ ] Christine's one-line confirmation that the approval includes the
      Privacy Policy and Terms (asked for; Rowayne to decide if it is needed
      before the switch).
- [ ] DNS login from Nish (section 1).
- [ ] TTLs lowered the day before.
- [ ] SMTP2GO domain verified, variables set, a test enquiry received at both
      addresses. Check that Vercel's `MAIL_TO` (if set) holds no made-up
      SmileOX address: the form now skips one, but it should not be there.
- [ ] v2.9.0 deployed to the preview and `docs/CHROME-DASHBOARD-CHECK.md` run
      (Blob uploads, a test post, the runtime logs, the read-only Neon check).
- [ ] `docs/SEO-URL-PARITY.md` sent to the SEO team; their exports added and
      the check run again.
- [x] `[VERIFY]` notes: kept off the public pages by the go-live switch since
      v2.9.0 (section 7a). The answers are still wanted.
- [x] Share image: since v2.8.1 the shopfront photo without the NOW OPEN
      A-frame, cropped to 1200 x 630 (`/images/img-b0fc5965f7.jpg`), everywhere.
- [ ] `PUBLISH_HOOK_URL` set in Vercel (Production) to a deploy hook on the
      `main` branch, so **Publish website** works. Until then it says
      "Publishing is not set up yet." and changes only go live with the next push.
- [ ] `ALLOW_FIRST_USER` not set anywhere.
- [ ] No practice logins yet: they come after the switch
      (`docs/HANDOVER-STEPS-FOR-GYA.md`).

## 7a. The go-live switch and what each hidden item needs

`src/golive.config.ts` (GYA only, the practice cannot change it). With
`goLive: true` (the default since v2.9.0):

- no `[VERIFY]` note reaches a public page (the build stops if one does), and
- an offer shows only once its period is known: `ongoing: true` (the practice
  confirms in writing it has no end date) or a `start` and `end` date
  (`'YYYY-MM-DD'`, Sydney time). A dated offer drops off by itself after its
  end date: at the next build, and in visitors' browsers on the day.

Change a value, commit and push (or run the next update script); Vercel
rebuilds. The dashboard still shows every hidden word, card and answer with a
dashed outline and a yellow note, so editing a page never loses them.

| Hidden on the website | Where | What brings it back |
| --- | --- | --- |
| $199 or no-gap new patient first visit (**on since v2.12.0**, ongoing) | Home offer strip, Offers card, New Patients card, 10 suburb pages' offer section, the six service cost cards, Check-ups and Scale, Clean & Oral Hygiene cost wording, four FAQ answers and the FAQ structured data, the Offers description, the site search list | The offer period from the practice: `OFFERS.newPatient` gets `ongoing: true` or `start` and `end` |
| 5% seniors discount (**on since v2.12.0**, ongoing) | Offers card, Payment Options card and description, one FAQ answer (needs both offers) | The same for `OFFERS.seniors` |
| Philips ZOOM in-chair whitening, $750 including a take-home whitening kit valued at $350 at no extra cost (price from Nish via Christine, 21 Nov 2026, in since v2.9.3, `priceConfirmed: true`; **on since v2.12.0**, the kit since v2.12.1; "discounted rate" still off) | Offers card, Teeth Whitening cost wording | The offer period from the practice (`ongoing: true`, or `start` and `end`). Also: "at a discounted rate" needs the usual price it is discounted from, or GYA takes those words out; and the practice should be able to show the kit is worth $350 |
| "[VERIFY] offer period, and the usual price behind discounted rate..." | Offers, whitening card | The same answer as above. The note stays hidden either way |
| "[VERIFY] whether the practice is a current Invisalign provider..." | FAQ, orthodontics (and its structured data) | Invisalign yes or no. Yes: GYA may name Invisalign. No: it stays "clear aligners". The note stays hidden either way |
| "[VERIFY] if analytics are added before launch..." | Privacy Policy, cookies | Only matters if GA4 or the Meta Pixel is switched on. The build stops if an ID is set while the policy still says "only the cookies necessary" |
| "[VERIFY] to be reviewed by the practice..." | Privacy Policy and Terms | Approved with the whole site (Christine, 20 Nov 2026), recorded in `GO_LIVE.legalApproved`. The note stays hidden |

Generic wording is left where an offer is hidden: the FAQ keeps "Yes. New
patients can book online any time." and the Offers page keeps the CDBS card.
The approved wording comes back exactly as it was once the offer is on.

Not changed by the switch: the CDBS card ($0 bulk billed, a government
scheme, with its terms) and the period line under the cards (since v2.12.0:
"Offers current as of 8 December 2026 and ongoing until further notice.").

Still waiting on the practice: the up-to-date list is section 7g. As written on
20 Nov 2026: AHPRA numbers for Dr Nish, Dr Nav
and Zoe; Dr Dimple's AHPRA number and whether she holds specialist
registration in Orthodontics (her full name, Dr Dimple Sharma, arrived with
Nish's bios on 21 Nov 2026); how Dr Rav would like her name shown and her
qualifications; the exact names of Dr Nav's and Dr Dimple's further
qualifications; the whitening offer period; the SmileOX intake address.

## 7b. Dr Rav before launch (v2.9.1, photo v2.9.2, bio v2.9.3)

Nish asked for Dr Rav before launch (Christine, 20 Nov 2026). She is on the
website as a dentist: Our Team card "Dr Rav", role Dentist, her AHPRA line
(DEN0002297808), and her homepage slide. Since v2.9.2 both show her photo
(Christine, 20 Nov 2026, 5:35 PM, taken in reception to match the other
dentists' portraits; Dr Nish and Dr Nav keep theirs). What the dentists have,
side by side:

| | Dr Nish | Dr Nav | Dr Rav | Dr Dimple |
| --- | --- | --- | --- | --- |
| Photo on the card | yes | yes | yes (v2.9.2) | letter D |
| Short bio on the card | yes (v2.9.3, from his own bio) | yes (v2.9.3) | yes (v2.9.3) | yes (v2.9.3) |
| Qualifications | none supplied (experience line only) | card and profile, in his bio's words (v2.12.4) | none supplied; her profile page is ready, empty | on her card (v2.12.4) |
| AHPRA line | shown (v2.12.4) | shown (v2.12.4) | shown | ready, number not supplied yet |
| Own profile page | `/dr-nisheeth-agrawal` | `/dr-navneet-karan` | ready at `/dr-rav`, switched off | no |
| Homepage slide | photo, name, AHPRA line (v2.12.4), bio, interests, View profile | the same, with the College Fellowship (v2.12.4) | photo, name, AHPRA line, bio (v2.9.3); View profile ready | letter D, name, bio (v2.9.3) |
| Related cards on other pages | on Dr Nav's page | on Dr Nish's page | none (her own page links Dr Nish and Dr Nav) | none |
| Structured data (Person) | on the profile page | on the profile page | ready on her profile page, with the AHPRA number | none |

**Bios (v2.9.3).** Nish sent bios for Dr Nish, Dr Nav, Dr Rav, Zoe and
Dr Dimple (to Christine, 20 Nov 2026 10:30 PM; forwarded 21 Nov 2026
7:50 AM). The Our Team cards, Dr Rav's and Dr Dimple's homepage slides and
Dr Rav's (hidden) profile page use the shortened versions Rowayne wrote for
the cards (21 Nov 2026, 7:51 AM). Dr Nish's bio says more than 20 years in
dentistry and the Hunter since 2008, so every "nearly ten years" on the site
was corrected (his card, slide, profile page and its description and
structured data, and ten suburb pages). Not added until the practice confirms
the exact names: Dr Nav's Postgraduate Diploma in Aesthetic and Restorative
Dentistry and ICOI Fellowship; Dr Dimple's Bachelor of Dental Surgery and
Master of Dental Surgery in Orthodontics (her title stays Dentist). Zoe's
profile already lists her two degrees, as in the new bio.

**Missing for Dr Rav** (from the practice, in writing):

1. Her qualifications: degree, university and year.
2. Whether to show "Dr Rav" or her full name. Nish's bio calls her
   "Dr Ravneet Kaur"; the AHPRA register (16 Nov 2026) has "Dr Ravneet Kaur
   Arora", which the site keeps for the structured data
   (`PRACTITIONERS.rav.showFullName` in `src/team.config.ts`).
3. Optional: languages or areas of interest she would like listed.

Her profile page has the photo and the bio and can go on with one switch
(`PRACTITIONERS.rav.profilePage`), but would show no qualifications yet.

Her photo arrived on 20 Nov 2026 and is on her card, her slide and her
(hidden) profile page, including its structured data.

**When they arrive:** the photo and bio go on her card and slide in the
dashboard (the practice can do this too: `docs/CLIENT-GUIDE.md`, "Adding a new
dentist's photo and bio"). For her profile page, GYA fills in
`content/pages/dr-rav.json` (bio and qualifications; the photo and the
structured data "image" are in since v2.9.2), then sets `PRACTITIONERS.rav.profilePage` to true. The build
stops if the page is switched on without its bio. Its address stays `/dr-rav`
whichever name is shown.

## 7c. Staff photos and permission log (v2.9.1, on in v2.9.3)

A support team photo shows on Our Team only once **Show photo on website
(permission confirmed)** is ticked for that person (Team screen, or
`photoApproved` in `content/team.json`). Rowayne asked for permission to be
confirmed before each one is used. The practice can tick it themselves after
go-live, or GYA can switch it in the repo.

| Person (as on the site) | Photo received | Permission (who confirmed, date) | Shown on site |
| --- | --- | --- | --- |
| Debbie (badge says "Deb") | 20 Nov 2026, Christine's email "Last minute staff photos", body "Deb" | Christine, 20 Nov 2026 5:57 PM ("given all ok consent to have photo up"); Rowayne, 21 Nov 2026 | yes (v2.9.3) |
| Kathryn | 20 Nov 2026 6:52 PM, Christine's email "Kathryn" | the same | yes (v2.9.3) |
| Riley | 20 Nov 2026 6:53 PM, Christine's email "Riley" | the same | yes (v2.9.3) |
| Layeba | 20 Nov 2026, Christine's email "Layeba" | the same | yes (v2.9.3) |
| Holly | 20 Nov 2026 7:54 PM, Christine's email "Holly" ("slightly better quality than my first"; the first was in the 5:57 PM email) | Christine, 20 Nov 2026 | yes (v2.9.3) |
| Christine | 20 Nov 2026 7:59 PM, Christine's email "Christine", her own photo ("used a different photo that I had in my phone") | Christine herself, sending it for the website | yes (v2.9.3) |

Each photo was matched to the person by the subject or body of Christine's
email, never by the picture. Cropped to 4:3 and resized only (800 x 600 sRGB
WebP, no metadata), eyes at the same height across the set; nothing edited.
The four were taken in the same spot, so the end of the practice sign shows at
the top left of each (the person stands too close to the edge of the frame for
a head and shoulders crop to leave it out). Kathryn wears the charcoal
uniform and the others dusty pink: left as it is.

**Switched on in v2.9.3.** Christine wrote "Holly / And given all ok consent
to have photo up" with the staff photos (20 Nov 2026, 5:57 PM), and Rowayne
asked on 21 Nov 2026 for the team photos to be added. Holly's and Christine's
photos use the same crop as the others (Christine's was taken closer, so her
head is a little larger and the top of her hair is cropped). To take a photo
down: dashboard, Team, untick **Show photo on website (permission
confirmed)** on that row, Save, Publish website.

Questions for the practice:

- Debbie or Deb? The site says "Debbie"; her badge says "Deb".
- If anyone on the support team is under 18, their permission should come from
  a parent or guardian as well.

## 7d. Nish's review of 21 Nov 2026 (v2.10.0): still to confirm

Christine, 21 Nov 2026 4:28 PM: Nish "has picked up a few more things ... so
maybe not so ready". **No domain switch until the practice approves v2.10.0.**

The homepage now has a New Patient Offer section (moved up, under "We're here
to care") and the menu has "New Patients & Offers". Like every offer, the
section and the "New Patient Offer" menu link stay off the public pages until
`OFFERS.newPatient` has its period (`ongoing: true`, or `start` and `end`) in
`src/golive.config.ts`. Before that can be set, the practice confirms in
writing:

| # | Question for the practice | Why |
| --- | --- | --- |
| 1 | When does the new patient offer start and end, or is it ongoing? | AHPRA: every offer shows its period |
| 2 | Is it for new patients of every age, or adults only? | Who qualifies |
| 3 | Is the gap waived for every health fund, or only participating funds? (The site says "participating health fund"; the old site said "ALL health fund patients") | The two disagree |
| 4 | Is the gap waived only when the fund pays at least $199, as the old site said? | Condition to print with the price |
| 5 | Is it still a flat $199 for patients without health cover? | The price |
| 6 | Does the first visit include all of: full exam, treatment plan, X-rays, scale and clean, fluoride? Which X-rays (for example two bitewings)? | Inclusions |
| 7 | Is anything excluded (for example a full mouth X-ray or 3D scan, or extra treatment found on the day)? | Conditions |
| 8 | Does the $50 deposit apply to every new patient booking, and does it always come off the visit? **Answered 10 Dec 2026:** it is for Saturday appointments (v2.12.5) | Condition already on the site |
| 9 | Whitening: when does the $750 offer start and end, or is it ongoing? | AHPRA: period |
| 10 | Whitening: is the usual price $1,000 (the old site said "Usually $1000")? If not, we take out "discounted rate" | A discount needs the usual price |
| 11 | Whitening: what is the take-home kit worth on its own (the site says $350)? | The value has to be the real price |
| 12 | Saturdays: still 9am to 4pm, and does the $50 deposit apply to every booking or only Saturdays? **Deposit answered 10 Dec 2026:** Saturday appointments | Old-site wording |
| 13 | Payment plans: still through humm, interest free? Any fees or minimum amount? | Old-site wording; credit terms |
| 14 | Kids: the old site said "Save $1056" under CDBS. The site now says up to $1,158 over two calendar years (the 2026 to 2027 cap). OK to keep that, without a "save" figure? | Government cap, changes each year |

Not used from the old site on purpose: "Save $1056" (out of date), "So why
wait!", "TODAY" and "In an EMERGENCY book your appointment today!" (urgency
wording), and "for free" (written "at no extra cost").

The Offers page's other cards (seniors 5%, whitening) are unchanged and stay
off until their periods are set.

## 7e. Nish's feedback of 2 Dec 2026 (v2.11.0): offers status

Nish noticed the new patient offer is not on the homepage and that Current
Offers shows only the Children's Dental Benefits Schedule. That is the
go-live switch at work: both offers are built and stay off until the
practice answers 7d. As of 6 Dec 2026 none of the 14 questions in 7d has
been answered, so `OFFERS.newPatient` and `OFFERS.whitening` stay off and
no price for them is published.

The smallest set of answers that switches each one on:

| Offer | Needed | 7d |
| --- | --- | --- |
| New patient first visit | The offer period (dates, or "ongoing") | 1 |
| | Gap waived for every health fund or only some, and only when the fund pays $199 or more? | 3, 4 |
| | Still a flat $199 without cover? | 5 |
| | Inclusions as listed (full exam, treatment plan, X-rays, scale and clean, fluoride), and which X-rays | 6 |
| | The $50 deposit: not part of the offer (Saturday appointments, v2.12.5) | 8 |
| Teeth whitening ($750) | The offer period (dates, or "ongoing") | 9 |
| | The usual price behind "discounted rate", or we take those words out | 10 |
| | The take-home kit is $350 when bought on its own | 11 |

**v2.11.1 (7 Dec 2026):** both offers now show on the staging preview with
their full wording (`previewOnly: true`), at Rowayne's request, so Christine
and Nish can review them in place. They still do **not** show on
www.toothncare.com.au: a build for the real domain leaves them out until the
answers below are in. If the domain is switched before then, the homepage
offer section, the menu link and both cards drop off the live site by
themselves.

Then set `ongoing: true` (or `start` and `end`) on the offer in
`src/golive.config.ts`, update the period line under the Offers cards
("Offers current as of ..."), and push. The homepage section, the menu
link and both Offers cards appear by themselves. Screenshots of how they
will look are in the v2.11.0 previews.

With the offers off, the homepage goes straight from "We're here to care"
to the services, the menu's New Patients & Offers shows Current Offers and
New Patients Welcome, and Current Offers shows the CDBS card at full width.

## 7f. Christine's email of 7 Dec 2026 (v2.12.0): offers answered, terms still to confirm

Christine, 7 Dec 2026: "Also need all the offers up ... Current ones we still have
available", with a screenshot of the old site's Offers page. **The offer period
(7d questions 1 and 9) is answered: ongoing until further notice.** All four offers
are switched on (`ongoing: true`) for the preview and the live domain, and the
Offers page says "Offers current as of 8 December 2026 and ongoing until further
notice."

The cards use the old site's wording, with nothing added. Terms the old site did not
give are marked in the pages and stay off the website until the practice confirms
them (switches in `src/golive.config.ts`, all off):

| Switch | Words it holds back | Where | Question for the practice |
| --- | --- | --- | --- |
| `deposit` | **v2.12.5:** "A $50 deposit is required to book a Saturday appointment." (the new patient deposit wording is gone) | Fees & Payments, FAQ and its structured data | Approve the wording. On the preview now (`previewOnly`) |
| `combining` | "Applies to treatment fees at this practice. Can't be combined with the new-patient offer.", and the FAQ "Can I combine offers?" | Offers card, FAQ | What does the 5% apply to, and can it be used with other offers? |
| `whiteningDiscount` | "at a discounted rate" (and no "half price") | Offers card, Teeth Whitening | Is the usual price $1,500, so we can say "half price"? |
| `whiteningKit` | "Includes a take-home whitening kit valued at $350 at no extra cost" | Offers card, Teeth Whitening | **On since v2.12.1:** Nish supplied these words on 21 Nov 2026 and the offer is current (7 Dec) |

Also changed to the old site's terms: "no-gap with a participating health fund"
is now "no-gap if your health fund covers (or rebates) $199 or more" everywhere,
since the old site says ALL health fund patients.

Kept, for the practice to confirm or remove: "Any treatment recommended beyond the
first visit is quoted separately" (suburb pages), the whitening card's "Suitability
assessment required before whitening" and "Results vary from person to person", and
"Just mention it at reception" (Payment Options). Removed from the cards: "Health
fund rebates vary by policy - we'll confirm yours with HICAPS on the day" (new
patient card), "No card to carry, no hoops" (seniors) and "If anything here has
expired, the price we quote in your treatment plan is the one that stands".

CDBS: our card says up to $1,158 over two consecutive calendar years, the
2026 to 2027 government cap (ADA). The old site's "$1056.00" is an earlier cap, so it
is not used.

To switch one on: set `ongoing: true` on it and push. The words come back exactly.
The check after the build fails if any held-back words reach a page while their
switch is off.

## 7g. The "photo editing handover" email thread, closed (v2.12.1, 8 Dec 2026)

Rowayne's thread to Cess, "Tooth n Care website: photo editing handover", 18
messages from 20 Nov to 7 Dec 2026, checked request by request against the build
(the pages, the content and dashboard data, and screenshots), not only the release
notes.

| # | Date (Sydney) | Request | Status | Version | Evidence | What's left |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 20 Nov, 6:01 AM | How the practice adds photos and makes updates; steps or handover option; no publishing or access yet | Done | v2.9.0, guide v2.10.0 and v2.12.1 | `docs/CLIENT-GUIDE.md` and the PDF: photos (2), wording, offers and **Publish website** (3), a staff photo (4, "Showing a staff photo"); `docs/HANDOVER-STEPS-FOR-GYA.md` | Logins, after the switch |
| 2 | 20 Nov, 11:01 AM | Record Christine's approval; launch timing unconfirmed | Done | v2.9.1 | This file (top, and section 7); `GO_LIVE.legalApproved` | Launch date (Q8 below) |
| 3 | 20 Nov, 2:36 PM | Dr Rav before launch: photo, profile details, flag what's missing | Done, profile page waiting on the practice | v2.9.1 to v2.11.0 | /our-team card and the homepage slide: photo (`dr-rav-2.webp`), Dentist, AHPRA line, bio; /dr-rav is a 404 (switched off) | Q1 |
| 4 | 20 Nov, 3:00 PM | Deb and Holly: confirm permission first | Done | v2.9.3 | /our-team: Debbie and Holly with photos; permission log in 7c (Christine, 20 Nov, 5:57 PM) | Q4 (Deb or Debbie) |
| 5 | 20 Nov, 3:54 PM | Kathryn and Riley: confirm permission first | Done | v2.9.3 | /our-team; 7c | Q4 (Riley, if under 18) |
| 6 | 20 Nov, 3:56 PM | Layeba: confirm permission first | Done | v2.9.3 | /our-team; 7c | None |
| 7 | 20 Nov, 4:55 PM | Holly: use the newer copy | Done | v2.9.3 | `team-holly.webp` is the 7:54 PM copy (7c) | None |
| 8 | 20 Nov, 5:01 PM | Christine's own photo: does it fit the style? | Done | v2.9.3 | /our-team; 7c (taken closer, same crop) | None |
| 9 | 21 Nov, 4:11 AM | Whitening $750 including a $350 take-home kit; four surgeries, keep the recovery room | Done | price v2.9.3, offer on v2.12.0, kit v2.12.1; surgeries v2.9.3 | /offers and /teeth-whitening show the kit; /our-clinic and /our-team "Four surgeries, a recovery room ..."; no "five surgeries" anywhere | Q5 (usual price, for "half price") |
| 10 | 21 Nov, 4:51 AM | Clinician bios for Dr Nish, Dr Nav, Dr Rav, Zoe and Dr Dimple; Dr Dimple stays Dentist | Done | v2.9.3; Dr Dimple's line back in v2.12.2 | /our-team cards and the homepage slides; profile pages. Dr Dimple: Dentist, Nish's line, no qualifications | Q2, Q3 |
| 11 | 21 Nov, 1:29 PM | Heads-up: more changes coming, nothing to assign | Nothing to do | | | |
| 12 | 21 Nov, 6:13 PM | Dr Dimple's photo, checked against the other clinicians' | Done | v2.10.0, reframed v2.11.0 | `dr-dimple-2.webp`, matched by Christine's email, cropped only | None |
| 13 | 21 Nov, 6:50 PM | Stock photos: Cosmetic tile, Restorative tile and banner, Preventative tile | Done | v2.10.0 | Homepage tiles: Cosmetic shows a shade guide and smile (veneers and whitening); Restorative tile and /restorative-dentistry banner show a bridge on an implant model. Preventative kept its photo: the "mouthguard" was a clear aligner case, and the Mouthguards page photo also shows snap-on veneers | None |
| 14 | 21 Nov, 7:24 PM | Header: menu, logo, address and email in aqua; phone and Book Online stand out (and in the banner); New Patient Offer on the homepage; Offers link between Services and Fees | Done | v2.10.0, v2.11.0 | Menu 12.5 px 600; logo 54 px; address and email 13 px in aqua `#7FF6F0`; "New Patients & Offers" between Services and Fees & Payments | None |
| 15 | 21 Nov, 7:34 PM | Current Offers easy to find in the menu; New Patient Offer featured on the homepage | Done | v2.10.0, on since v2.12.0 | Menu: New Patient Offer, Current Offers; homepage section under "We're here to care" | None |
| 16 | 21 Nov, 7:38 PM | Faint tooth glow on the FAQ, the Laser Dentistry banner and "What we use the laser for", and Our Team "Related pages" | Done, approved by Christine on 9 Dec 2026 | v2.12.1, on the live website from v2.12.5 | `LOOK.toothGlow: true`; contrast AA | None |
| 17 | 2 Dec, 8:23 PM | Dr Rav and Dr Dimple headshots matched; larger heading and Book button; orthodontics photo; menus; offers back | Done | v2.11.0, v2.11.1, v2.12.0 | /our-team, homepage, menus at 390 to 1920 | None |
| 18 | 7 Dec, 2:47 PM | Lighter aqua shading; Offers box on the homepage; the same prices and conditions on the homepage, Offers and New Patients | Done | v2.12.0 (on GitHub with this release) | All three pages: $199, no-gap if your health fund covers $199 or more, the same inclusions | Q6, Q7 |

### The SmileOX "ToothnCare Edits" audit (8 Dec 2026): closed in v2.12.2

A Claude in Chrome audit read all 18 tasks in the group (VA-1665 to VA-1684, VA-1817, VA-1820,
VA-1866, VA-1870) and checked 27 requests on the staging preview (v2.12.1): 23 done. v2.12.2
finishes Dr Dimple's bio line, and fixes three things no task covered: the homepage slider
details (Dr Nav's fellowship, Dr Nish's "dentures"), the header phone button between 1024 and
1240 px, and the phone menu button running off the edge once the header sticks.

Left on purpose:

- **Preventative tile** (optional): the photo Nish meant was a clear aligner case, and the only
  real mouthguard photo also shows snap-on veneer trays, so the tile keeps its photo.
- **Before and after photos**: the placeholders stay until the practice supplies real cases.

The homepage heading (VA-1817) was enlarged in v2.11.0; the audit could not compare it with
the earlier version, so it is left as it is.

Still the same as Dr Nav's slide was: his profile page and ten suburb pages call him a Fellow
of the Royal Australasian College of Dental Surgeons, and Dr Nish's profile page and those
suburb pages list dentures among his interests. Both come from the practice's previous
website. Not changed in v2.12.2 (outside the audit); to bring them in line, ask GYA.

### Photo shading (v2.12.3, 9 Dec 2026)

Photo shading: left fade per Christine 8 to 9 Dec, Option A on preview. Her mock-up of 8 Dec (the
About Us and Meet the Team boxes, dark on the left behind the words, clear photo on the right) is the
target. Option B (lighter) was sent as screenshots. She is looking for better photos; any she sends
are cropped and resized only. The shading is CSS (`public/styles/mobile-fixes.css`, the `--photo-*`
variables), so it can be tuned in one place.

### AHPRA numbers and qualifications (v2.12.4, 9 Dec 2026)

Christine sent the register screenshots for Dr Nish (DEN0001323856), Dr Nav (DEN0002060557) and
Dr Rav (DEN0002297808, unchanged), and asked whether the bios cover the qualifications. Done:

- [x] Dr Nish's, Dr Nav's and Dr Rav's numbers on their cards, slides and profile pages (Dr Rav's
      profile page is still off), with the `identifier` in the Person structured data.
- [x] Dr Nav's qualifications (card, profile; the Royal Australasian College Fellowship back on
      his slide), Zoe's degrees on her card, Dr Dimple's degrees on her card (title Dentist).

Still open (also under "Still needed from the practice"):

- [x] Zoe's AHPRA number: DEN0002438189, on the site since v2.12.5 (from her certificate, via
      Christine, 9 Dec 2026).
- [ ] **Check DEN0002438189 on the AHPRA register (Nuo Xu) before launch.** The certificate itself
      says it is not for confirming registration; the online register is.
- [ ] Dr Dimple's AHPRA number (not in anything received so far, including Christine's re-send of
      9 Dec 2026), and her registration type (specialist in Orthodontics, or general).
- [ ] Dr Nish's degree, university and year.
- [ ] Dr Rav's degree, university and year.
- [ ] Names (Christine is asking each person, 10 Dec 2026; most will probably keep the old
      site's names). No display name changes until she confirms:
  - Dr Rav: the register has "Ravneet Kaur Arora"; the site shows "Dr Rav".
  - Dr Nav: the register has "Navneet Vishaal Karan"; the site shows "Dr Navneet Karan" and "Dr Nav".
  - Zoe: her certificate has "Nuo Xu"; the site shows "Zoe Xu" and "Zoe".
  - The support team (for example Deb or Debbie).

Details: `docs/qualifications-check-v2.12.4.md`.

### Saturday deposit, banners, offer band and the tooth glow (v2.12.5, 10 Dec 2026)

- [ ] **Deposit wording to approve:** "A $50 deposit is required to book a Saturday appointment." on
      Fees & Payments and in the FAQ (Christine, 10 Dec 2026). Preview only until approved: then set
      `OFFERS.deposit.ongoing` to true in `src/golive.config.ts`. The older "$50 booking deposit for
      new patients" wording is gone from every page. `docs/COPY-LOG.md` has the entry.
- [x] **Tooth glow approved** (Christine, 9 Dec 2026: "yes I still like the glow of the tooth in
      background"). On the FAQ, Laser Dentistry and Our Team, on the preview and the live website
      (`LOOK.toothGlow: true`). The tooth on the "Ready to smile with confidence?" band is the photo of
      the clinic's sign, unchanged.
- [x] Page banners on phones and tablets like the homepage boxes: the photo clear at the top, the
      words below with the shade behind them only. Our Team: the sign sits beside the heading on
      laptops.
- [x] Homepage offer band: the family's faces in view at every width (Christine's laptop video,
      9 Dec 2026).

### New patient offer $249 and Dr Nav's post-nominals (v2.12.6, 10 Dec 2026)

- [x] **New patient offer now $249** (was $199), Nish via Christine, 10 Dec 2026 (VA-1950, VA-1949).
      Same wording, inclusions and "New patients only."; the no-gap threshold moves with the price.
      Set once in `OFFERS.newPatient.price` (`src/golive.config.ts`); the pages say
      `{{site:newPatientPrice}}` (`{new-patient-price}` in the dashboard). Current Offers now says
      "Offers current as of 10 December 2026 and ongoing until further notice."
- [ ] **Outside the website** (GYA, not the build): Google Ads, Meta ads, the Google Business Profile
      offer, any SmileOX automations and any printed material that quote $199. Nothing in the repo
      points at an ad or a campaign landing page; the site search list is updated.
- [x] **Dr Nav's post-nominals:** "BDSc (CSU), FRACDS (GDP), FICOI, PGDipClinDent" (Christine,
      10 Dec 2026, 6:40 PM) under his name on Our Team, his homepage slide and his profile, and in his
      structured data. Nobody else has supplied any.
- [ ] **Confirm the full name of Dr Nav's diploma** (PGDipClinDent vs "Postgraduate Diploma in Aesthetic
      and Restorative Dentistry", as his bio says). The bio sentence stays until confirmed.
- [x] Christine reconfirmed on 10 Dec 2026 (12:48 PM) that the $50 deposit is for all Saturday
      appointments. The wording on the preview still needs her OK before it goes live (below).
- [x] Zoe keeps her name and details as they are (Christine, 10 Dec 2026).

### Names, Dr Dimple, before and after, Saturday deposit (v2.12.7, 11 Dec 2026)

- [x] Short names as headings everywhere (Dr Nish, Dr Nav, Dr Rav, Zoe, Dr Dimple); full names beside the
      AHPRA numbers for Dr Nish, Dr Nav and Dr Rav, and in their Person structured data.
- [ ] **Dr Rav:** is she happy with "Dr Ravneet Kaur Arora" (the AHPRA register name)?
- [ ] **Dr Dimple:** her AHPRA number and her full name as registered, and her registration type. Christine's
      "Dr Dimple" email (10 Dec 2026, 11:17 PM) had no attachment in the forward. When the number arrives,
      **check it on the AHPRA register** before it goes on.
- [ ] **Approve Dr Dimple's visiting line:** "Dr Dimple visits Tooth n Care regularly to see patients for
      orthodontic treatment. Please call us to check when she's next in." Preview only until then
      (`DR_DIMPLE.visitingNoteApproved`). Her title "Visiting Dentist" is on everywhere.
- [ ] **Dr Nish's and Dr Rav's degrees** (degree, university and year): neither Nish's bios nor the old site
      give one.
- [ ] **Approve the "Coming soon" before and after wording** on Envision Your Smile (preview only,
      `LOOK.beforeAfterComingSoon`). Real photos later need each patient's written consent and must be
      unaltered.
- [ ] **Approve the deposit wording:** "A $50 deposit is required at the time of booking for Saturday
      appointments." (preview only, `OFFERS.deposit`).
- [ ] **Deposit in the booking system:** Book Online goes to the practice's Dental Hub booking page
      (`apac.dentalhub.online`, which now redirects to `booking.au.hsone.app`). Nothing on the website takes
      payment, and the booking page could not be checked from here. The clinic needs to set the Saturday
      deposit in their booking system. The booking link and flow are unchanged.
- [x] Seniors discount and whitening offer unchanged (no new details from the practice).

### Final review: clinic photos and the offer band (v2.12.8, 14 Dec 2026)

Christine (11 Dec 2026, 2:25 PM): "pretty happy with how it was all looking" and "ready to go once we have a
final check over". Nish has been asked to look over everything (12 Dec 2026, 1:05 AM). The GYA web team is on
break from **Friday 18 December 2026**.

- [ ] **Final approval from the clinic (Nish)** of the preview as a whole. Nothing goes live until then.
- [ ] **Target go-live:** before Friday 18 December 2026 (otherwise the new year).
- [x] Homepage "Who we are and how we care": shown on laptops as on Christine's phone (the shelves and the
      plant, lighter). Code only (`public/styles/mobile-fixes.css`), tied to that photo.
- [x] Homepage "Location & Clinic Tour": Christine's corner photo of 12 Dec 2026 (`img-ed36074f9b.webp`).
- [x] New patient offer band: the aqua shade back over the v2.12.5 layout; the faces in view on laptops.
- [x] The stock family photo (`img-185b536179.webp`) is gone from About Us, Restorative Dentistry and the
      Restorative boxes and search result. The offer band's family photo (`img-645aba0db7.webp`, a different
      one) stays: Christine is happy with it.
- [x] Feeling Nervous: the waiting room photo without the open cupboard and the bin.
- [ ] Before and after photos: after launch, as Christine said (11 Dec 2026). "Coming soon" stays preview only.

### Christine's photos as sent (v2.12.9, 14 Dec 2026)

A Claude in Chrome check of the three SmileOX groups against staging (14 Dec 2026) found 17 of 18 requests
done on v2.12.8; what was left was her photos. SmileOX VA-1985 to VA-1987 (14 Dec) are her 12 Dec emails
again and hold nothing new.

- [x] Homepage "Location & Clinic Tour": IMG_3475 itself.
- [x] Contact: the entrance (IMG_3486) in place of the old sign close-up.
- [x] Feeling Nervous and the Our Clinic banner: her waiting area photo (18-image13).
- [x] Our Clinic gallery (first photo) and the FAQ banner: her reception photo (03-image27).
- [x] Our Clinic gallery (last photo): her bench close-up (12-image24).
- [ ] **Not used: 24-image22** (the hallway with the mirror and basin). To use it, Christine would need to
      send the original, or a shot of the sign and corridor without the basin.
- [ ] **Share image:** `img-b0fc5965f7.jpg` is still the sparkle close-up of the sign. Swap it for the corner
      photo if Rowayne or Christine would like the link previews to match.
- [ ] After the push: dashboard > Media Library > **Import pictures into the Media Library**.
- [ ] **Final approval from the clinic (Nish)**, before Friday 18 December 2026. Nothing goes live until then.

### Final audit before the domain switch (v2.12.10, 14 Dec 2026)

Every page of v2.12.9 was checked on a local production build, both as the staging preview and as the
live domain: 58 pages (the 55 in the sitemap, Privacy Policy, Terms and the 404 page) at 1440 and 390 px,
the twelve key pages at 1920, 1366, 1280, 1024, 768 and 360 as well, and every page again at 601, 700,
768 and 820. The dashboard was set up from nothing on a new local database (first login, both Import
buttons, an Admin and an Editor). No staging or production database was touched and no email was sent.
The full report is in the GYA project: `tooth-n-care/pre-golive-full-audit-v2.12.10-2026-12-14.md`.

Fixed in v2.12.10 (see CHANGELOG.md):

- [x] **Blocker:** homepage search results led to the 404 page.
- [x] Addresses ending in .html, .htm, .php and so on: the page, or the practice's own 404 page.
- [x] Suburb pages and Areas We Serve: the Opening hours box cut off on tablets and small laptops.
- [x] Enquiry form: an empty form sent straight away showed "Thank you".
- [x] A brand new database could not be set up (one migration stopped).
- [x] Import pictures added another copy of the share picture each time.
- [x] The practice's "Dentist" structured data names the website and a picture on every page.
- [x] `/version.txt` says which release and commit a deployment was built from.

For Rowayne, before the switch:

- [ ] Run `bash scripts/audit/check-staging.sh` after the push (read only). Expect "RESULT: PASS", release
      2.12.10 and the pushed commit.
- [ ] Run `scripts/audit/neon-row-counts.sql` in the Neon console (SELECT only) and compare with the
      numbers at the top of that file.
- [ ] **SmileOX intake address:** the form emails `reception@toothncare.com.au` and `rowayne@gyaclients.com`
      only. If the practice's SmileOX intake address should get enquiries too, add it in Site Settings >
      Who receives enquiries (or `MAIL_TO`). A made-up or placeholder address is never emailed.
- [ ] **SMTP2GO:** `toothncare.com.au` verified as a sender domain, `SMTP2GO_API_KEY` and `MAIL_FROM`
      (`website@toothncare.com.au`) set in Vercel, then one real test enquiry on staging: it should arrive
      at both inboxes and show as "Emailed" under Enquiries.
- [ ] **`PUBLISH_HOOK_URL`:** a Vercel deploy hook on `main`, added as an environment variable. Until then
      "Publish website" answers "Publishing is not set up yet" and dashboard edits stay in the dashboard.
- [ ] **DNS login** for Webpulse from Nish, and the TTLs lowered the day before.
- [ ] **Share image:** still the sparkle close-up of the sign. Say if the corner photo should replace it.
- [ ] Click once on staging: Book Online (`apac.dentalhub.online`, which passes on to
      `booking.au.hsone.app`: check it opens Tooth n Care's own booking page), Get Directions, Facebook, Instagram and X. The SuperCare page linked from Fees & Payments is titled
      "Tooth N Care Sydney" on their side: worth a word with SuperCare.
- [ ] After the switch: `NEXT_PUBLIC_SERVER_URL=https://www.toothncare.com.au` and redeploy; run
      `bash scripts/audit/check-staging.sh https://www.toothncare.com.au` (nothing may say noindex); sign
      in at www.toothncare.com.au/admin; Publish website; one test enquiry; Search Console Domain property
      and submit `https://www.toothncare.com.au/sitemap.xml`; practice logins; the rest of section 8.

Looked at and left as they are (not blockers):

- **Titles over 60 characters:** /nervous-patients (77), /faq (65), /envision-your-smile (64),
  /veneers-and-laminates (61). **Descriptions over 160:** 15 pages, the longest /areas-we-serve (200).
  Google shortens them; the wording is the SEO team's. The dashboard's SEO screen lists them under
  "Worth a look".
- **Wording to keep an eye on (approved copy, not changed):** "easy and stress-free" (menu, New Patients
  Welcome), "better outcomes for you" (menu, Our Technology), "A few shades brighter, safely" and "a
  modest, safe improvement" (Teeth Whitening), "Done well it is transformative" (Veneers), "Is CDBS
  really free?" (FAQ). None is a banned word; say if the practice would rather soften any of them.
- **Photos shown larger than they are on big screens:** the suburb banner (`img-3eb5e2ff15.webp`, 1086 px
  wide), Preventative and General Dentistry banners (1000 px wide), and at 1920 px the Fees & Payments
  and FAQ banners. They sit under a shade and look acceptable; sharper originals would be better.
- **Speed (Lighthouse, phone, local build):** performance 86 to 93, accessibility 95, practices 96,
  SEO 100. The largest item is the first picture or heading appearing at 2.8 to 3.9 seconds on a slow
  phone connection (five style sheets and Google Fonts load first).
- **`npm audit`:** 2 high, both inside Payload's own /cms screens (dompurify in its code editor, ws), not
  on the public site. Update them with the Next.js security upgrade after go-live.
- **Small things in the dashboard:** the enquiries download shows times in UTC (the screen shows Sydney
  time); on a phone the Enquiries table scrolls sideways inside its box.
- **Small things on the site:** the dots under the homepage team slider are small to tap on a phone (the
  arrows and swiping work); the phone menu button keeps the label "Open menu" while the menu is open;
  "Back to top" exists on the FAQ page only.

### The live domain, 18 Dec 2026 (v2.12.11)

Christine wrote on 17 Dec 2026 (9:41 pm): the new website came up, but a result picked from the homepage
search "just goes to a blank page". Checked on 18 Dec from outside, read only:

- **The cause** is the search fault found in the audit of 14 Dec and fixed in v2.12.10, which had not been
  pushed. On v2.12.9 each search result links to `<page>.html`, for example
  `https://www.toothncare.com.au/tooth-extraction.html`. That address answers "not found" (404) with a page
  that has nothing in it, so the visitor sees white. It is the same in every browser and on staging, and it
  has nothing to do with the timing of the deployment.
- **The domain:** `www.toothncare.com.au` and `toothncare.com.au` both answer with the new site. GitHub
  `main` and `cms` are at `83aa80b` (v2.12.9).
- **The site still called itself staging.** `NEXT_PUBLIC_SERVER_URL` still holds
  `https://toothncaresep10.vercel.app`, so the live pages carried canonical tags, a robots.txt and a
  sitemap that all named the staging address, which is served with "noindex". Left alone, Google is told
  that the real pages live on an address it may not index.
- For the same reason **three items the practice has not approved were on show on the live domain**: the
  Saturday deposit sentence (Fees & Payments, FAQ), the "Before and after photos: coming soon" panel
  (Envision Your Smile) and Dr Dimple's visiting line (Our Team).

Fixed in v2.12.11 (see CHANGELOG.md):

- [x] A production deployment with the practice's domain attached uses `https://www.toothncare.com.au` for
      canonicals, the sitemap, robots.txt and structured data, even while the variable holds the staging
      address. Branch previews keep the preview address, noindex and a closed robots.txt.
- [x] With that, the three unapproved items are hidden on the live domain again. To switch one on once the
      practice approves it: the deposit, `OFFERS.deposit` in `src/golive.config.ts` (set
      `ongoing: true`); the "coming soon" panel, `LOOK.beforeAfterComingSoon: true` in `src/look.config.ts`;
      Dr Dimple's line, `DR_DIMPLE.visitingNoteApproved: true` in `src/team.config.ts`.
- [x] No address ends on a blank page: the 404 page has its words in the HTML; any address that is not a
      real file gets it; error screens; one automatic reload when a file of the site's code is missing;
      sections show themselves if the fade-in script has not; the search results are also plain links.
- [x] The enquiry form counts a send only when SMTP2GO answers 200 with `succeeded` at least 1 and `failed`
      0, and saves SMTP2GO's reason on the enquiry when it does not.
- [x] `MAIL_CC` and a "Copied (CC)" list in Site Settings.

For Rowayne (none of this was changed by the release; all of it is a setting in Vercel, SMTP2GO or the
dashboard):

- [ ] **Promote:** v2.12.11 goes to the branch `preview/v2.12.11` first. Tap through the preview on an
      iPhone (the steps are printed by the update script), then run the script's `promote` step.
- [ ] **After promote:** `bash scripts/audit/check-staging.sh https://www.toothncare.com.au` (expect
      "RESULT: PASS", release 2.12.11, canonicals on www, nothing saying noindex) and
      `bash scripts/audit/check-addresses.sh` (expect "none ends on a blank page").
- [ ] **`NEXT_PUBLIC_SERVER_URL`:** set it to `https://www.toothncare.com.au` (Production) when convenient
      and redeploy. The site no longer depends on it, but the variable should say what is true.
- [ ] **The bare domain:** in Vercel > Domains, set `toothncare.com.au` to redirect to
      `www.toothncare.com.au` (308). Today both answer with the pages themselves. The canonical tags
      already name www, so this is tidiness, not a fault.
- [ ] **`toothncare.vercel.app`:** the first, static version of the site is still public and can be
      indexed. It links to `.html` pages and shows "$199" and "A $50 deposit applies". Take the project
      down, or switch on Vercel Authentication for it.
- [ ] **Skew Protection (Vercel > Project Settings > Advanced):** it keeps a page that was opened before a
      new release talking to the release it came from, for the site's code files, dashboard navigation
      and saves. It would **not** have prevented Christine's blank page (that was a plain link to an
      address that does not exist, and Vercel's own notes say it does not cover whole-page loads). It is
      worth having for the dashboard, where somebody may be editing while a release goes out. Pro plan
      or above; on by default for projects created after 19 Nov 2024; a redeploy is needed after
      switching it on. Rowayne decides.
- [ ] **SMTP2GO** (the key was added and removed on 17 Dec after two test enquiries, 4:36 and 5:02 pm,
      showed as sent and did not arrive):
      1. disable or rotate that key in SMTP2GO, since it has been in a Vercel variable and in a browser;
      2. look at **Activity** in SMTP2GO for those two sends: delivered, bounced, or rejected because the
         sender is not verified;
      3. verify `toothncare.com.au` as a sender domain **in the same SMTP2GO account as the key** (three
         CNAME records at the DNS host; section 6);
      4. then add the new key as `SMTP2GO_API_KEY` (Production), redeploy, and send one test enquiry. From
         v2.12.11 a send that SMTP2GO does not accept shows as "Email failed" under Enquiries with
         SMTP2GO's own reason, and the visitor is asked to call.
      Until a key is set, every enquiry is saved under **Enquiries** and the visitor sees "Sorry, we could
      not send that just now. Please call us on 02 4933 4667 and we will help straight away." Somebody
      needs to look at Enquiries in the meantime.
- [ ] **To reception, CC Rowayne:** in Site Settings > Who receives enquiries, take
      `rowayne@gyaclients.com` out of the main list. He is then copied (CC) through the built in copy
      address, or add addresses under "Copied (CC)". Publish website afterwards.
- [ ] **SmileOX intake address:** still not supplied. Add it under Who receives enquiries when it arrives.
- [ ] **Enquiries since go-live:** the number could not be read from outside (it needs a sign-in). Look at
      Dashboard > Enquiries; any marked "Email failed" was never emailed to the practice.

### Still needed from the practice

1. **Dr Rav:** her qualifications (degree, university, year). Her profile page stays
   off until then.
2. **Dr Nish:** his degree, university and year. (Dr Nav's, Zoe's and Dr Dimple's
   qualifications are on the site since v2.12.4, in the words of Nish's bios:
   `docs/qualifications-check-v2.12.4.md`.)
3. **Dr Dimple:** her AHPRA registration number and registered full name, and whether
   she holds specialist registration in Orthodontics or general registration only. An empty number shows
   nothing. Dr Nish's, Dr Nav's, Dr Rav's and Zoe's are on the site (v2.12.4,
   v2.12.5); check Zoe's on the register before launch.
4. **Names** as each person would like them shown (Christine is asking; see the list
   above; Zoe keeps hers, 10 Dec 2026). Also for the support team: Deb or Debbie? And if Riley (or anyone else)
   is under 18, a parent's or guardian's OK too.
5. **Whitening:** the usual price, if they would like "half price" shown.
6. **Seniors discount:** what the 5% applies to, and whether it can be combined
   with other offers.
7. **Saturday deposit:** approve "A $50 deposit is required at the time of booking for Saturday
   appointments." (v2.12.7), and set the deposit up in the booking system.
7a. **Dr Nav's diploma:** its full name (PGDipClinDent in his post-nominals; "Postgraduate
   Diploma in Aesthetic and Restorative Dentistry" in his bio).
8. **Launch:** when they would like to go live, and who at the practice needs a
   dashboard login (names and email addresses).
9. **Before and after photos** to replace the placeholders (after launch is fine: until
   then the "coming soon" panel shows on the preview only).
10. **Approval of two preview-only items:** the "Before and after photos: coming soon" panel on
    Envision Your Smile, and Dr Dimple's line ("Dr Dimple visits Tooth n Care regularly to see patients
    for orthodontic treatment. Please call us to check when she's next in."). Both show on the staging
    preview and are hidden on the live domain until approved.
11. **Nish's final approval** of the whole site. The team breaks on Friday 18 December 2026.

## 8. After the switch

- [ ] `NEXT_PUBLIC_SERVER_URL` is `https://www.toothncare.com.au` in Vercel
      Production and the latest production deployment was redeployed after
      setting it (section 3).
- [ ] `https://toothncare.com.au` and `http://www.toothncare.com.au` both land
      on `https://www.toothncare.com.au` with a padlock.
- [ ] The URL check against the real domain:
      `node scripts/seo/check-url-parity.mjs --base https://www.toothncare.com.au --pages --strict-media`
      (0 chains, 0 not found, 0 problems).
- [ ] Sign in at `https://www.toothncare.com.au/admin`. The
      `toothncaresep10.vercel.app` address no longer accepts dashboard sign in
      and saving (expected: it is not an allowed origin once the custom domain
      is production); use the real address from now on.
- [ ] **Publish website** works: `PUBLISH_HOOK_URL` is a deploy hook on
      `main` (Vercel, Settings, Git, Deploy Hooks). Press it once and watch a
      deployment start.
- [ ] Send a test enquiry from the live form; check both inboxes and
      **Enquiries**.
- [ ] Email still arriving at the practice (send one to reception from an
      outside address).
- [ ] Google Search Console: add a **Domain** property for
      `toothncare.com.au` (verified with a TXT record at Webpulse), submit
      `https://www.toothncare.com.au/sitemap.xml`, and use URL Inspection on
      the home page. No change of address is needed: the domain stays the same.
- [ ] Google Business Profile: website link set to
      `https://www.toothncare.com.au/` and the booking link to the online
      booking page.
- [ ] Bing Webmaster Tools: import from Search Console.
- [ ] GA4 and Meta Pixel only once the practice has approved Privacy Policy
      wording that names them (the build stops otherwise). Then the IDs in
      **Site Settings**, **Tracking**, and a real visit in GA4 Realtime.
- [ ] Logins for the practice: `docs/HANDOVER-STEPS-FOR-GYA.md`.
- [ ] Tell the practice the old site's tawk.to chat box is gone.
- [ ] A week later: Vercel logs and Search Console for 404s from old
      addresses not covered above.
- [ ] After 30 days with no issues: cancel the old hosting, keeping the DNS
      (or move the DNS somewhere the practice controls first).
- [ ] Separate release after go-live: Next.js 16.4.5 (security fixes released
      3 November 2026; see the v2.9.0 CHANGELOG entry).

## 9. Worth raising with the practice (not part of the switch)

These are about the practice's email, not the website, and should only be
changed with whoever manages their Google Workspace:

- The SPF record does not include Google (`include:_spf.google.com`), so mail
  the practice sends through Gmail can fail SPF checks.
- There is no Google DKIM key (`google._domainkey`) and no DMARC record. Gmail
  and Yahoo now expect both for reliable delivery.
