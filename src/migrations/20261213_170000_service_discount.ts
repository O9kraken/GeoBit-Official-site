import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "estimator" ADD COLUMN IF NOT EXISTS "discount_percent" numeric DEFAULT 60 NOT NULL`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`ALTER TABLE "estimator" DROP COLUMN IF EXISTS "discount_percent"`)
}
