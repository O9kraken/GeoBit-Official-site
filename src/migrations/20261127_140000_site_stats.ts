import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Счётчик посещений: суммы по дням (без данных о посетителях) */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE IF NOT EXISTS "site_hits" (
    "day" date NOT NULL,
    "kind" varchar(10) NOT NULL,
    "key" varchar(200) NOT NULL,
    "n" integer NOT NULL DEFAULT 0,
    PRIMARY KEY ("day", "kind", "key")
  );
  CREATE INDEX IF NOT EXISTS "site_hits_day_idx" ON "site_hits" ("day");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE IF EXISTS "site_hits";`)
}
