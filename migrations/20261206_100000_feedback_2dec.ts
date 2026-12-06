import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v2.11.0 (6 December 2026): Nish's feedback of 2 Dec 2026, sent by Christine.
 *
 *   - Dr Rav's photo: the same photograph, framed like the other dentists'
 *     portraits (/images/dr-rav-2.webp), on her Our Team card, her homepage
 *     slide and her profile page (still switched off), and in that page's
 *     structured data. Dr Dimple's photo is set in src/team.config.ts.
 *   - The photo descriptions follow the other dentists' pattern: "Dr Rav,
 *     dentist at Tooth n Care" on the card and profile, the name alone on the
 *     homepage slide.
 *   - The homepage Orthodontics tile shows braces (/images/img-3633b2da4e.webp,
 *     the photo already on the Metal Braces page) instead of a check-up.
 *
 * Each change is made only where the value is still exactly what v2.10.0 left,
 * and a photo only where none has been chosen in the dashboard, so anything
 * changed in the dashboard is left alone. A second run changes nothing. On an
 * empty database nothing matches.
 */
type Field = { slug: string; key: string; field: string; kind: 'image' | 'text'; old: string; new: string }
const FIELDS: Field[] = [
  { slug: 'our-team', key: 'our-team-03-small-team-familiar-faces', field: 'image-4', kind: 'image', old: '/images/dr-rav.webp', new: '/images/dr-rav-2.webp' },
  { slug: 'our-team', key: 'our-team-03-small-team-familiar-faces', field: 'image-description-alt-text-4', kind: 'text', old: '{{site:ravName}}, Dentist', new: '{{site:ravName}}, dentist at Tooth n Care' },
  { slug: 'index', key: 'index-06-team', field: 'image-4', kind: 'image', old: '/images/dr-rav.webp', new: '/images/dr-rav-2.webp' },
  { slug: 'index', key: 'index-06-team', field: 'image-description-alt-text-4', kind: 'text', old: '{{site:ravName}}, Dentist', new: '{{site:ravName}}' },
  { slug: 'dr-rav', key: 'dr-rav-03-about', field: 'image-1', kind: 'image', old: '/images/dr-rav.webp', new: '/images/dr-rav-2.webp' },
  { slug: 'dr-rav', key: 'dr-rav-03-about', field: 'image-description-alt-text-1', kind: 'text', old: '{{site:ravName}}, Dentist', new: '{{site:ravName}}, dentist at Tooth n Care' },
  { slug: 'index', key: 'index-03-services', field: 'image-6', kind: 'image', old: '/images/img-12677198d2.webp', new: '/images/img-3633b2da4e.webp' },
]
// the page's structured data is kept as JSON text inside JSON, so its quotes are escaped
const SCHEMA = { slug: 'dr-rav', old: '\\"image\\": \\"/images/dr-rav.webp\\"', new: '\\"image\\": \\"/images/dr-rav-2.webp\\"' }

type Db = MigrateUpArgs['db']
const countOf = (r: unknown) => (r as { rowCount?: number })?.rowCount ?? 0

async function field(db: Db, f: Field, from: string, to: string) {
  if (f.kind === 'image') {
    return countOf(await db.execute(sql`
      UPDATE "pages_sections_content" AS c SET "built_in" = ${to}
      FROM "pages_sections" AS s, "pages" AS p
      WHERE c."_parent_id" = s."id" AND s."_parent_id" = p."id" AND p."page_slug" = ${f.slug} AND s."key" = ${f.key}
        AND c."field_id" = ${f.field} AND c."built_in" = ${from} AND c."image_id" IS NULL`))
  }
  return countOf(await db.execute(sql`
    UPDATE "pages_sections_content" AS c SET "text" = ${to}
    FROM "pages_sections" AS s, "pages" AS p
    WHERE c."_parent_id" = s."id" AND s."_parent_id" = p."id" AND p."page_slug" = ${f.slug} AND s."key" = ${f.key}
      AND c."field_id" = ${f.field} AND coalesce(c."text", '') = ${from}`))
}
async function schema(db: Db, from: string, to: string) {
  return countOf(await db.execute(sql`
    UPDATE "pages" SET "json_ld" = replace("json_ld", ${from}, ${to})
    WHERE "page_slug" = ${SCHEMA.slug} AND position(${from} in coalesce("json_ld", '')) > 0`))
}

export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  let photos = 0, words = 0
  for (const f of FIELDS) {
    const n = await field(db, f, f.old, f.new)
    if (f.kind === 'image') photos += n
    else words += n
  }
  const ld = await schema(db, SCHEMA.old, SCHEMA.new)
  payload.logger.info(
    `v2.11.0: photos placed (${photos} photos, ${words} photo descriptions, ${ld} structured data; `
      + '0 means already there or changed in the dashboard).',
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const f of FIELDS) await field(db, f, f.new, f.old)
  await schema(db, SCHEMA.new, SCHEMA.old)
}
