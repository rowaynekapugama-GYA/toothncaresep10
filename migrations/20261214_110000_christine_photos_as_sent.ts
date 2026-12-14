import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v2.12.9 (14 December 2026): Christine's own photos of 12 Dec 2026, used as she sent them (SmileOX
 * VA-1977, VA-1980, VA-1986). On top of 20261214_100000_clinic_photos_final_review (v2.12.8).
 *
 *   - Homepage "Location & Clinic Tour": IMG_3475, the corner shot she named first (v2.12.8 used the
 *     frame beside it, IMG_3474).
 *   - Contact, the band at the top: IMG_3486, the entrance with the ramp, rail and door, in place of the
 *     old close-up of the sign.
 *   - Feeling Nervous "Just tell us you're anxious" and the Our Clinic banner: her wider photo of the
 *     waiting area (18-image13), in place of the older, tighter photo of the same planters.
 *   - Our Clinic "A few corners of the practice", first photo, and the FAQ banner: her photo of the
 *     reception desk and lit sign (03-image27), in place of older photos of the reception.
 *   - Our Clinic "A few corners of the practice", last photo: her close-up of the waiting bench
 *     (12-image24), in place of the close-up of the tooth emblem (the emblem is in the first photo).
 *
 * A photo is only changed where its slot still holds the photo v2.12.8 left and no photo has been chosen
 * in the dashboard. Its stored size and its description change with it, each only where still as
 * v2.12.8 left them. Anything else is left alone and named in the log. A second run says so and changes
 * nothing. Undo puts v2.12.8 back wherever nothing was changed since.
 */
type Size = [w: string, h: string]
type Slot = {
  slug: string; key: string; field: string; oldSrc: string; newSrc: string
  oldSize?: Size; newSize?: Size; oldAlt?: string; newAlt?: string
}
const LOCATION = '/images/img-49d13126f9.webp'
const ENTRANCE = '/images/img-09649775b2.webp'
const RECEPTION = '/images/img-843d6ad7b8.webp'
const WAITING = '/images/img-a9b88590a4.webp'
const BENCH = '/images/img-01838e6aba.webp'
const OLD_WAITING = '/images/img-fd60f4158f.webp'
const GALLERY = 'our-clinic-04-a-few-corners-of-the-practice'
const SLOTS: Slot[] = [
  { slug: 'index', key: 'index-04-know-us', field: 'image-3', oldSrc: '/images/img-ed36074f9b.webp', newSrc: LOCATION },
  { slug: 'contact', key: 'contact-02-contact', field: 'image-1', oldSrc: '/images/img-6d8feac066.webp', newSrc: ENTRANCE, oldSize: ['1200', '800'], newSize: ['1600', '952'] },
  { slug: 'nervous-patients', key: 'nervous-patients-04-your-pace', field: 'image-1', oldSrc: OLD_WAITING, newSrc: WAITING },
  { slug: 'our-clinic', key: 'our-clinic-02-top', field: 'image-1', oldSrc: OLD_WAITING, newSrc: WAITING, oldSize: ['1152', '648'], newSize: ['1152', '864'] },
  { slug: 'our-clinic', key: GALLERY, field: 'image-1', oldSrc: '/images/img-510487387a.webp', newSrc: RECEPTION, oldSize: ['1152', '648'], newSize: ['1280', '720'] },
  {
    slug: 'our-clinic', key: GALLERY, field: 'image-8', oldSrc: '/images/img-1cc2c96e63.webp', newSrc: BENCH, oldSize: ['920', '600'], newSize: ['1280', '720'],
    oldAlt: 'The illuminated tooth emblem on the reception wall',
    newAlt: "A cushioned bench in the Tooth n Care waiting area, with the children's corner behind",
  },
  { slug: 'faq', key: 'faq-02-top', field: 'image-1', oldSrc: '/images/img-1a85f0dfa3.webp', newSrc: RECEPTION, oldSize: ['1086', '1448'], newSize: ['1280', '720'] },
]

type Db = MigrateUpArgs['db']
const countOf = (r: unknown) => (r as { rowCount?: number })?.rowCount ?? 0
const rowsOf = (r: unknown) => ((r as { rows?: Record<string, unknown>[] })?.rows ?? []) as Record<string, unknown>[]
const altOf = (field: string) => `image-description-alt-text-${field.split('-')[1]}`
const label = (s: Slot) => `${s.slug} ${s.key.replace(`${s.slug}-`, '')} ${s.field}`

async function setPhoto(db: Db, s: Slot, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "pages_sections_content" AS c SET "built_in" = ${to}
    FROM "pages_sections" AS ps, "pages" AS p
    WHERE c."_parent_id" = ps."id" AND ps."_parent_id" = p."id" AND p."page_slug" = ${s.slug} AND ps."key" = ${s.key}
      AND c."field_id" = ${s.field} AND c."built_in" = ${from} AND c."image_id" IS NULL`))
}
async function setSize(db: Db, s: Slot, from: Size, to: Size) {
  return countOf(await db.execute(sql`
    UPDATE "pages_sections_content" AS c SET "w" = ${to[0]}, "h" = ${to[1]}
    FROM "pages_sections" AS ps, "pages" AS p
    WHERE c."_parent_id" = ps."id" AND ps."_parent_id" = p."id" AND p."page_slug" = ${s.slug} AND ps."key" = ${s.key}
      AND c."field_id" = ${s.field} AND c."w" = ${from[0]} AND c."h" = ${from[1]}`))
}
async function setAlt(db: Db, s: Slot, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "pages_sections_content" AS c SET "text" = ${to}
    FROM "pages_sections" AS ps, "pages" AS p
    WHERE c."_parent_id" = ps."id" AND ps."_parent_id" = p."id" AND p."page_slug" = ${s.slug} AND ps."key" = ${s.key}
      AND c."field_id" = ${altOf(s.field)} AND coalesce(c."text", '') = ${from}`))
}
async function photoOf(db: Db, s: Slot): Promise<string | null> {
  const row = rowsOf(await db.execute(sql`
    SELECT c."built_in" AS "src" FROM "pages_sections_content" AS c
    JOIN "pages_sections" AS ps ON c."_parent_id" = ps."id" JOIN "pages" AS p ON ps."_parent_id" = p."id"
    WHERE p."page_slug" = ${s.slug} AND ps."key" = ${s.key} AND c."field_id" = ${s.field} LIMIT 1`))[0]
  return row ? String(row.src ?? '') : null
}

async function alreadyDone(db: Db): Promise<boolean> {
  for (const s of SLOTS) if ((await photoOf(db, s)) !== s.newSrc) return false
  return true
}

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  if (await alreadyDone(db)) {
    payload.logger.info("v2.12.9: Christine's photos as sent already on v2.12.9. Nothing to do.")
    return
  }
  let photos = 0, alts = 0
  const altTotal = SLOTS.filter((s) => s.newAlt !== undefined).length
  const left: string[] = []
  for (const s of SLOTS) {
    if (await setPhoto(db, s, s.oldSrc, s.newSrc)) {
      photos++
      if (s.oldSize && s.newSize) await setSize(db, s, s.oldSize, s.newSize)
      if (s.oldAlt !== undefined && s.newAlt !== undefined) (await setAlt(db, s, s.oldAlt, s.newAlt)) ? alts++ : left.push(`${label(s)} description`)
    } else left.push(label(s))
  }
  payload.logger.info(
    `v2.12.9: Christine's photos as sent (changed: ${photos} of ${SLOTS.length} photos, ${alts} of ${altTotal} descriptions. `
      + `Not changed: ${left.length ? `${left.join('; ')} (already done, or changed in the dashboard)` : 'none'}).`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const s of [...SLOTS].reverse()) {
    if (await setPhoto(db, s, s.newSrc, s.oldSrc)) {
      if (s.oldSize && s.newSize) await setSize(db, s, s.newSize, s.oldSize)
      if (s.oldAlt !== undefined && s.newAlt !== undefined) await setAlt(db, s, s.newAlt, s.oldAlt)
    }
  }
}
