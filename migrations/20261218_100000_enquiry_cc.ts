import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * v2.12.11 (18 December 2026): Site Settings gets a second list beside "Who
 * receives enquiries": the addresses copied (CC) on every enquiry. GYA only.
 *
 * This adds one empty table and changes nothing that is already stored: no page,
 * no wording, no photo and no existing setting. The list starts empty, so
 * enquiries go to exactly the same people as before until someone fills it in.
 * The release before this one (v2.12.9) never reads the table, so it keeps
 * working while a preview of v2.12.11 shares the same database.
 *
 * Safe to run twice: everything is "if not exists".
 * Undo: the table is dropped, and with it only the CC addresses typed since.
 */
export async function up({ db, payload }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "site_settings_enquiry_cc" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "address" varchar NOT NULL
    );
    DO $$ BEGIN
      ALTER TABLE "site_settings_enquiry_cc" ADD CONSTRAINT "site_settings_enquiry_cc_parent_id_fk"
        FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN null; END $$;
    CREATE INDEX IF NOT EXISTS "site_settings_enquiry_cc_order_idx" ON "site_settings_enquiry_cc" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "site_settings_enquiry_cc_parent_id_idx" ON "site_settings_enquiry_cc" USING btree ("_parent_id");`)
  payload.logger.info('v2.12.11: a list for enquiry CC addresses was added to Site Settings (empty; nothing else changed).')
}

export async function down({ db, payload }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "site_settings_enquiry_cc" CASCADE;`)
  payload.logger.info('v2.12.11 undone: the enquiry CC list was removed from Site Settings.')
}
