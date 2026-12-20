import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

// При развёртывании с нуля ранние импорты уже используют актуальную модель Payload.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "services" ADD COLUMN IF NOT EXISTS "heading" varchar;
    ALTER TABLE "services" ADD COLUMN IF NOT EXISTS "hero_image_id" integer
      CONSTRAINT "services_hero_image_id_media_id_fk" REFERENCES "media" ("id") ON DELETE SET NULL;
    CREATE INDEX IF NOT EXISTS "services_hero_image_idx" ON "services" ("hero_image_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "services" DROP COLUMN IF EXISTS "hero_image_id", DROP COLUMN IF EXISTS "heading";
  `)
}
