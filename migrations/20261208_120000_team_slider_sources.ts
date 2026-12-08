import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v2.12.2 (8 December 2026): the homepage team slider says only what the practice has supplied,
 * and the same as the Our Team page (SmileOX audit of 8 Dec 2026):
 *
 *   - Dr Nish: his interests as in his own bio of 21 Nov 2026 (cosmetic dentistry, veneers, wisdom
 *     teeth surgery, complex extractions and full-mouth rehabilitation), in place of the older list
 *     from the practice's previous website, which named dentures.
 *   - Dr Nav: "A Fellow of the Royal Australasian College of Dental Surgeons." held back, as on the
 *     Our Team page, until the practice confirms the qualification's exact name.
 *
 * Each change is made only where the slide still says exactly what v2.12.1 left there, so a slide
 * the practice has edited in the dashboard is left alone (the log counts it as not changed). A
 * second run changes nothing. On an empty database nothing matches.
 */
type Field = { slug: string; key: string; field: string; old: string; new: string }
const FIELDS: Field[] = [
 {
  "slug": "index",
  "key": "index-06-team",
  "field": "paragraph-1",
  "old": "More than 20 years in dentistry, with a special interest in veneers, wisdom teeth, dentures and full-mouth rehabilitation - and an easy sense of humour that settles even nervous patients.{{site:nishAhpra}}",
  "new": "More than 20 years in dentistry, with a special interest in cosmetic dentistry, veneers, wisdom teeth surgery, complex extractions and full-mouth rehabilitation - and an easy sense of humour that settles even nervous patients.{{site:nishAhpra}}"
 },
 {
  "slug": "index",
  "key": "index-06-team",
  "field": "paragraph-2",
  "old": "A Fellow of the Royal Australasian College of Dental Surgeons. Calm, unhurried and happiest with the tricky cases other people find daunting.{{site:navAhpra}}",
  "new": "Calm, unhurried and happiest with the tricky cases other people find daunting.{{site:navAhpra}}"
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
export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  const done: string[] = []
  const left: string[] = []
  for (const f of FIELDS) ((await field(db, f, f.old, f.new)) ? done : left).push(f.field === 'paragraph-1' ? 'Dr Nish' : 'Dr Nav')
  payload.logger.info(
    `v2.12.2: homepage team slider (${done.length} of ${FIELDS.length} slides changed${done.length ? `: ${done.join(', ')}` : ''}; `
      + `not changed: ${left.length ? `${left.join(', ')} (already done, or edited in the dashboard)` : 'none'}).`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const f of [...FIELDS].reverse()) await field(db, f, f.new, f.old)
}
