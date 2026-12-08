import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v2.12.1 (8 December 2026): the whitening take-home kit is switched on in
 * src/golive.config.ts (Nish supplied the words on 21 Nov 2026; Christine confirmed on
 * 7 Dec 2026 that the whitening offer is current and ongoing). This only updates the
 * reviewer note under the whitening card on Current Offers, which the website never
 * shows: it no longer asks for the value of the kit.
 *
 * Made only where the note is still exactly as v2.12.0 left it, so a dashboard edit is
 * left alone. A second run changes nothing. On an empty database nothing matches.
 */
type Field = { slug: string; key: string; field: string; old: string; new: string }
const FIELDS: Field[] = [
 {
  "slug": "offers",
  "key": "offers-03-current",
  "field": "paragraph-4",
  "old": "Whitening is only appropriate for some teeth and some conditions - we&rsquo;ll assess yours first and tell you honestly what to expect. <span class=\"verify\">[VERIFY] the usual price, before &ldquo;at a discounted rate&rdquo; or &ldquo;half price&rdquo; can show, and the value of the take-home kit.</span>",
  "new": "Whitening is only appropriate for some teeth and some conditions - we&rsquo;ll assess yours first and tell you honestly what to expect. <span class=\"verify\">[VERIFY] the usual price, before &ldquo;at a discounted rate&rdquo; or &ldquo;half price&rdquo; can show.</span>"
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
  let words = 0
  for (const f of FIELDS) words += await field(db, f, f.old, f.new)
  payload.logger.info(
    `v2.12.1: whitening kit note updated (${words} of ${FIELDS.length} wording changes; fewer means already there or changed in the dashboard).`,
  )
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const f of [...FIELDS].reverse()) await field(db, f, f.new, f.old)
}
