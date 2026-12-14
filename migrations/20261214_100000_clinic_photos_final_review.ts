import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v2.12.8 (14 December 2026): Christine's emails of 12 Dec 2026 ("Names for dentists" 1:05 AM, "different
 * photos" 1:19 AM, "Photos" 9:17 AM) and Rowayne's handover notes (VA-1670), the final review round.
 *
 *   - Homepage "Location & Clinic Tour" box: Christine's new photo of the corner of the clinic.
 *   - About Us, "A practice that belongs to its town": the Tooth n Care Dental Clinic sign on the clinic's
 *     side wall, in place of the stock photo of a family.
 *   - Restorative Dentistry, "Come in if": the photo of a patient holding a dental implant model (the
 *     homepage Dental Implants box), in place of the same stock family photo.
 *   - The Restorative boxes on Services, Dentist in Maitland, Metford and Thornton and the Restorative result
 *     in the homepage search: the homepage's Restorative photo, in place of the stock family photo.
 *   - Feeling Nervous, "Just tell us you're anxious": the waiting room with plants and the long bench, in
 *     place of the photo with the open cupboard and the bin.
 *
 * The rest of this release is in code (public/styles/mobile-fixes.css): the "Who we are" box on laptops,
 * the framing of the new Location photo and the aqua shade on the new patient offer band.
 *
 * A photo is only changed where its slot still holds the photo v2.12.7 left and no photo has been chosen in
 * the dashboard; its description changes with it. Anything else is left alone and named in the log. A
 * second run says so and changes nothing. Undo puts v2.12.7 back wherever nothing was changed since.
 */
type Slot = { slug: string; key: string; field: string; oldSrc: string; newSrc: string; oldAlt: string | null; newAlt: string | null }
const FAMILY = '/images/img-185b536179.webp'
const RESTORATIVE = '/images/img-2732f36440.webp'
const SLOTS: Slot[] = [
  { slug: 'index', key: 'index-04-know-us', field: 'image-3', oldSrc: '/images/img-6d8feac066.webp', newSrc: '/images/img-ed36074f9b.webp', oldAlt: null, newAlt: null },
  {
    slug: 'about', key: 'about-05-community', field: 'image-1', oldSrc: FAMILY, newSrc: '/images/img-de9fbaeeab.webp',
    oldAlt: 'A family visiting Tooth n Care in East Maitland',
    newAlt: 'The Tooth n Care Dental Clinic sign on the side wall of the clinic in East Maitland',
  },
  {
    slug: 'restorative-dentistry', key: 'restorative-dentistry-05-suits', field: 'image-1', oldSrc: FAMILY, newSrc: '/images/img-d2ab19ac7a.webp',
    oldAlt: 'Restorative dental treatment at Tooth n Care',
    newAlt: 'A patient holding a model of a dental implant with a crown',
  },
  {
    slug: 'nervous-patients', key: 'nervous-patients-04-your-pace', field: 'image-1', oldSrc: '/images/img-c23038ef65.webp', newSrc: '/images/img-fd60f4158f.webp',
    oldAlt: 'A quiet window seat with cushions in the Tooth n Care waiting area',
    newAlt: 'The waiting room at Tooth n Care, with plants and a long upholstered bench',
  },
  { slug: 'services', key: 'services-03-everything-we-do-in-one-place', field: 'image-3', oldSrc: FAMILY, newSrc: RESTORATIVE, oldAlt: null, newAlt: null },
  { slug: 'dentist-maitland', key: 'dentist-maitland-05-treatments', field: 'image-2', oldSrc: FAMILY, newSrc: RESTORATIVE, oldAlt: null, newAlt: null },
  { slug: 'dentist-metford', key: 'dentist-metford-05-treatments', field: 'image-3', oldSrc: FAMILY, newSrc: RESTORATIVE, oldAlt: null, newAlt: null },
  { slug: 'dentist-thornton', key: 'dentist-thornton-05-treatments', field: 'image-3', oldSrc: FAMILY, newSrc: RESTORATIVE, oldAlt: null, newAlt: null },
]
/** The homepage search list (in the page's scripts): the Restorative result's picture. Anchored on that
 *  result's keywords, as the Crowns and Bridges result already uses the Restorative photo. */
const RESULT = '"k": "restorative repair rebuild damaged", "i": '
const SEARCH = { slug: 'index', old: `${RESULT}"${FAMILY}"`, new: `${RESULT}"${RESTORATIVE}"` }

type Db = MigrateUpArgs['db']
const countOf = (r: unknown) => (r as { rowCount?: number })?.rowCount ?? 0
const rowsOf = (r: unknown) => ((r as { rows?: Record<string, unknown>[] })?.rows ?? []) as Record<string, unknown>[]
/** How a string is written inside the stored list (pages.body_scripts is JSON.stringify of a list). */
const stored = (s: string) => JSON.stringify(s).slice(1, -1)
const altOf = (field: string) => `image-description-alt-text-${field.split('-')[1]}`
const label = (s: Slot) => `${s.slug} ${s.key.replace(`${s.slug}-`, '')} ${s.field}`

async function setPhoto(db: Db, s: Slot, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "pages_sections_content" AS c SET "built_in" = ${to}
    FROM "pages_sections" AS ps, "pages" AS p
    WHERE c."_parent_id" = ps."id" AND ps."_parent_id" = p."id" AND p."page_slug" = ${s.slug} AND ps."key" = ${s.key}
      AND c."field_id" = ${s.field} AND c."built_in" = ${from} AND c."image_id" IS NULL`))
}
async function setAlt(db: Db, s: Slot, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "pages_sections_content" AS c SET "text" = ${to}
    FROM "pages_sections" AS ps, "pages" AS p
    WHERE c."_parent_id" = ps."id" AND ps."_parent_id" = p."id" AND p."page_slug" = ${s.slug} AND ps."key" = ${s.key}
      AND c."field_id" = ${altOf(s.field)} AND coalesce(c."text", '') = ${from}`))
}
async function photoOf(db: Db, s: Slot): Promise<{ src: string; chosen: boolean } | null> {
  const row = rowsOf(await db.execute(sql`
    SELECT c."built_in" AS "src", c."image_id" AS "img" FROM "pages_sections_content" AS c
    JOIN "pages_sections" AS ps ON c."_parent_id" = ps."id" JOIN "pages" AS p ON ps."_parent_id" = p."id"
    WHERE p."page_slug" = ${s.slug} AND ps."key" = ${s.key} AND c."field_id" = ${s.field} LIMIT 1`))[0]
  return row ? { src: String(row.src ?? ''), chosen: row.img != null } : null
}
async function replaceScript(db: Db, from: string, to: string) {
  const [a, b] = [stored(from), stored(to)]
  return countOf(await db.execute(sql`
    UPDATE "pages" SET "body_scripts" = replace("body_scripts", ${a}, ${b})
    WHERE "page_slug" = ${SEARCH.slug} AND position(${a} in coalesce("body_scripts", '')) > 0`))
}
async function hasScript(db: Db, s: string) {
  return rowsOf(await db.execute(sql`
    SELECT 1 AS "x" FROM "pages" WHERE "page_slug" = ${SEARCH.slug} AND position(${stored(s)} in coalesce("body_scripts", '')) > 0`)).length > 0
}

async function alreadyDone(db: Db): Promise<boolean> {
  for (const s of SLOTS) {
    const p = await photoOf(db, s)
    if (!p || p.src !== s.newSrc) return false
  }
  return hasScript(db, SEARCH.new)
}

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  if (await alreadyDone(db)) {
    payload.logger.info('v2.12.8: clinic photos for the final review already on v2.12.8. Nothing to do.')
    return
  }
  let photos = 0, alts = 0, search = 0
  const altTotal = SLOTS.filter((s) => s.newAlt !== null).length
  const left: string[] = []
  for (const s of SLOTS) {
    if (await setPhoto(db, s, s.oldSrc, s.newSrc)) {
      photos++
      if (s.oldAlt !== null && s.newAlt !== null) (await setAlt(db, s, s.oldAlt, s.newAlt)) ? alts++ : left.push(`${label(s)} description`)
    } else left.push(label(s))
  }
  ;(await replaceScript(db, SEARCH.old, SEARCH.new)) ? search++ : left.push('index site search list')
  payload.logger.info(
    `v2.12.8: clinic photos for the final review (changed: ${photos} of ${SLOTS.length} photos, ${alts} of ${altTotal} descriptions, `
      + `${search} of 1 search list. Not changed: ${left.length ? `${left.join('; ')} (already done, or changed in the dashboard)` : 'none'}).`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await replaceScript(db, SEARCH.new, SEARCH.old)
  for (const s of [...SLOTS].reverse()) {
    if (await setPhoto(db, s, s.newSrc, s.oldSrc)) {
      if (s.oldAlt !== null && s.newAlt !== null) await setAlt(db, s, s.newAlt, s.oldAlt)
    }
  }
}
