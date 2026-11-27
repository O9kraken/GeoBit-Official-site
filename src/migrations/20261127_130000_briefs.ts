import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN CREATE TYPE "public"."enum_briefs_site_type" AS ENUM('landing', 'vizitka', 'corp', 'shop', 'unsure'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_briefs_status" AS ENUM('new', 'discussed', 'agreed'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  CREATE TABLE IF NOT EXISTS "briefs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"company" varchar,
  	"site_type" "enum_briefs_site_type",
  	"tz_text" varchar,
  	"answers" jsonb,
  	"status" "enum_briefs_status" DEFAULT 'new',
  	"lead_id" integer,
  	"token" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "briefs_id" integer;
  DO $$ BEGIN ALTER TABLE "briefs" ADD CONSTRAINT "briefs_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN null; END $$;
  CREATE INDEX IF NOT EXISTS "briefs_lead_idx" ON "briefs" USING btree ("lead_id");
  CREATE INDEX IF NOT EXISTS "briefs_token_idx" ON "briefs" USING btree ("token");
  CREATE INDEX IF NOT EXISTS "briefs_updated_at_idx" ON "briefs" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "briefs_created_at_idx" ON "briefs" USING btree ("created_at");
  DO $$ BEGIN ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_briefs_fk" FOREIGN KEY ("briefs_id") REFERENCES "public"."briefs"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN null; END $$;
  CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_briefs_id_idx" ON "payload_locked_documents_rels" USING btree ("briefs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "briefs" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "briefs" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_briefs_fk";
  
  DROP INDEX "payload_locked_documents_rels_briefs_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "briefs_id";
  DROP TYPE "public"."enum_briefs_site_type";
  DROP TYPE "public"."enum_briefs_status";`)
}
