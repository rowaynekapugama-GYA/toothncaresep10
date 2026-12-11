# Qualifications and AHPRA check (v2.12.4, 9 December 2026)

Sources:

- Nish's clinician bios: Nish to Christine, 20 Nov 2026, 10:30 PM; forwarded to Rowayne on 21 Nov 2026 and again on 9 Dec 2026 at 3:57 PM, with "Do the bios have the dentists qualifications needed?"
- AHPRA public register screenshots, forwarded by Christine on 9 Dec 2026 (3:34 to 3:37 PM). All three show Dental Practitioner, General registration:
  - Dr Navneet Vishaal Karan: DEN0002060557.
  - Dr Ravneet Kaur Arora: DEN0002297808.
  - Dr Nisheeth Agrawal: DEN0001323856. Status Registered; conditions, undertakings and reprimands: none.

Nothing here is invented. A qualification or number not supplied by the practice is listed as still needed.

## Qualifications

| Practitioner | Bio wording (20 Nov 2026) | On the site now (v2.12.4) | Still needed |
| --- | --- | --- | --- |
| Dr Nish | No degree. "With over 20 years of experience in dentistry ... since moving to Australia in 2008." | No degree shown. Experience line on his card, slide and profile: "more than 20 years of experience in dentistry", "since moving to Australia in 2008". | Degree, university and year. |
| Dr Nav | "A graduate of Charles Sturt University, Dr Nav holds a Fellowship with the Royal Australasian College of Dental Surgeons, a Postgraduate Diploma in Aesthetic and Restorative Dentistry, and a Fellowship with the International Congress of Oral Implantologists." | Card: that sentence, as written. Slide: "Holds a Fellowship with the Royal Australasian College of Dental Surgeons." Profile list: Fellowship with the Royal Australasian College of Dental Surgeons; Postgraduate Diploma in Aesthetic and Restorative Dentistry; Fellowship with the International Congress of Oral Implantologists. No post-nominal letters. Also on his profile, from the original copy (not the bios): "Bachelor of Dental Science, Charles Sturt University, Orange NSW", and the Fellowship "in 2021". | Nothing required. Optional: the practice to confirm the degree name and the year 2021, which come from the original copy. |
| Dr Rav | No degree. "has been practising in Australia for the past five years." | No degree. Card and slide: "Dr Rav practises general dentistry with an interest in cosmetic dentistry. She takes time to listen and explain treatment options clearly." | Degree, university and year. How her name should show (see below). |
| Zoe | "She graduated from the University of Newcastle with a Bachelor of Oral Health in 2016, followed by a Bachelor of Oral Health Therapy in 2019." | Card: that sentence, starting "Zoe graduated". Profile (already): "Bachelor of Oral Health, University of Newcastle, 2016" and "Bachelor of Oral Health Therapy, University of Newcastle, 2019". | Nothing. |
| Dr Dimple | "She holds a Bachelor of Dental Surgery and a Master of Dental Surgery in Orthodontics" | Card: "She holds a Bachelor of Dental Surgery and a Master of Dental Surgery in Orthodontics." Title Dentist. Not on her homepage slide. Nothing calls her an orthodontist or a specialist (`specialistOrthodontics` stays false; the build now stops if her bio or qualifications say either). | Whether she holds specialist registration in Orthodontics, or general registration only. |

## AHPRA registration numbers

Shown as "AHPRA Reg. No. ..." (one format, from `ahpraHtml` in `src/team.config.ts`). On the Our Team cards and the homepage slides the line now sits under the name for everyone, where Dr Rav's and Dr Dimple's already were. On the profile pages it sits under "registered with AHPRA" in the list.

| Practitioner | Number | Where it shows | Structured data |
| --- | --- | --- | --- |
| Dr Nish | DEN0001323856 | Our Team card, homepage slide, profile page | `identifier` on his profile page's Person |
| Dr Nav | DEN0002060557 | Our Team card, homepage slide, profile page | `identifier` on his profile page's Person |
| Dr Rav | DEN0002297808 (the same as on the site since 16 Nov 2026) | Our Team card, homepage slide; her profile page is still off | `identifier` ready on her profile page, which is off |
| Zoe | still needed | nothing shows | none until supplied |
| Dr Dimple | still needed | nothing shows | none (no profile page) |

The register's division row was not in the screenshots, so `ahpraDivision` stays empty for Dr Nish and Dr Nav (it only adds a description to the structured data).

## Names

The site keeps the names the practice uses. For the practice to decide:

- Dr Nav: the register has "Dr Navneet Vishaal Karan"; the site has "Dr Navneet Karan" (photo descriptions, page title, structured data) and "Dr Nav".
- Dr Rav: the register has "Dr Ravneet Kaur Arora"; Nish's bio has "Dr Ravneet Kaur"; the cards say "Dr Rav". Should her profile show "Ravneet Kaur Arora"? (`PRACTITIONERS.rav.showFullName` and `profilePage`.)

## AHPRA wording check

Checked every bio sentence that is live or added in v2.12.4 for: "highly qualified", "excellent clinical outcomes", "exceptional chairside manner", "highly skilled", "the best possible treatment outcomes". None is on the site, so nothing needed changing. They appear only in the bios:

| Phrase | Bio | On the site |
| --- | --- | --- |
| highly qualified | Dr Nav, Dr Dimple | No. Dr Nav's card names the qualifications instead; Dr Dimple's line starts at "a special interest". |
| excellent clinical outcomes | Dr Nish | No |
| exceptional chairside manner | Dr Rav | No |
| highly skilled | Zoe | No |
| the best possible treatment outcomes | Dr Dimple | No |

Also not used, for the same reason: Dr Nav's "stress-free" visits, Dr Dimple's "advanced postgraduate training in orthodontics" and "extensive knowledge and experience in teeth straightening" (they could read as specialist standing while her registration is unconfirmed), and "transform their smiles".

## Older wording left as it is

Same qualification, older words, not changed in v2.12.4 (the release touches the cards, slides and profiles only):

- Dr Nav's profile heading and banner ("a Fellow of the Royal Australasian College of Dental Surgeons"), its Google description and structured data description.
- The FAQ answer "Dr Nav holds a Fellowship of the Royal Australasian College of Dental Surgeons, a postgraduate qualification in managing complex cases."
- Ten suburb pages ("a Fellow of" or "a Fellowship of" the College), and Dr Nish's "dentures" there and on his profile, from the practice's previous website.

## v2.12.6 note (10 Dec 2026): Dr Nav's post-nominals

v2.12.4 showed no post-nominal letters for anyone, because none had been supplied. On 10 Dec 2026 (6:40
PM, email "Dr Nav") Christine sent Dr Nav's: **BDSc (CSU), FRACDS (GDP), FICOI, PGDipClinDent**. They
show exactly as supplied, between his name and his AHPRA line on his Our Team card and homepage slide,
under the heading of his profile, and as `honorificSuffix` in his Person structured data
(`PRACTITIONERS.nav.postNominals` in `src/team.config.ts`). Nobody else has supplied post-nominals, so
nobody else shows them.

To confirm with the practice: "PGDipClinDent" usually stands for a Postgraduate Diploma in Clinical
Dentistry, while his bio (and his card and profile) say "a Postgraduate Diploma in Aesthetic and
Restorative Dentistry". The bio sentence is unchanged until the practice confirms the diploma's full name.

## v2.12.7 note (11 Dec 2026): names and the qualifications still missing

Christine (10 Dec 2026, 10:53 PM): everyone keeps their short name as the heading (Dr Nish, Dr Nav,
Dr Rav, Zoe, Dr Dimple), with the full name added "somehow"; for qualifications, "just use what's in old
site". Rowayne's handover note (7:54 PM): check Nish's forwarded bios first, then the old site; flag gaps.

**Full names**, shown at the start of the AHPRA line ("Dr Nisheeth Agrawal · AHPRA Reg. No. ...") on the
Our Team card, the homepage slide and the profile, and as the Person `name` (with the short name as
`alternateName`):

| Heading | Full name shown | Source |
| --- | --- | --- |
| Dr Nish | Dr Nisheeth Agrawal | AHPRA register screenshot (9 Dec 2026) |
| Dr Nav | Dr Navneet Karan | Christine, 10 Dec 2026 (the register has Dr Navneet Vishaal Karan) |
| Dr Rav | Dr Ravneet Kaur Arora | AHPRA register screenshot (her page is still off); Christine to confirm she is happy with it |
| Zoe | none added | Zoe keeps her name and details as they are (Christine, 10 Dec 2026); her certificate has Nuo Xu |
| Dr Dimple | none added | **gap**: no verified full name ("Dr Dimple Sharma" is in Nish's bio of 20 Nov 2026, but she has no AHPRA number on file to check it against) |

**Qualifications, by source:**

| Person | Nish's bios (20 Nov 2026; no newer forward received) | Old site (`meet-our-teams.htm`, read 11 Dec 2026) | On the site |
| --- | --- | --- | --- |
| Dr Nish | none ("over 20 years of experience") | none ("a General Dentist with nearly 10 years' experience") | no degree: **gap** |
| Dr Nav | CSU graduate, RACDS Fellowship, PG Diploma, ICOI Fellowship | bachelor's degree from Charles Sturt University, Orange; Fellow of the RACDS | as in v2.12.4 and v2.12.6 (post-nominals from Christine); diploma name to confirm |
| Dr Rav | none ("practising in Australia for the past five years") | not on the old site | no degree: **gap** |
| Zoe | Bachelor of Oral Health 2016, Bachelor of Oral Health Therapy 2019, Newcastle | the same | unchanged |
| Dr Dimple | Bachelor of Dental Surgery, Master of Dental Surgery in Orthodontics | not on the old site | unchanged (v2.12.4); title now "Visiting Dentist" |

Christine's "Dr Dimple" email (11:17 PM) mentions information from Dr Dimple's own clinic, but no
attachment came through in the forward, so nothing was taken from it: no full name, AHPRA number or
qualification. Nothing from another clinic's website is copied onto this site.
