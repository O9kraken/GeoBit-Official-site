import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_projects_project_kind" AS ENUM ('client', 'own', 'other');
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;

    ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "project_kind" "public"."enum_projects_project_kind";
    ALTER TABLE "projects_rels" ADD COLUMN IF NOT EXISTS "services_id" integer;
    DO $$ BEGIN
      ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_services_fk"
        FOREIGN KEY ("services_id") REFERENCES "public"."services" ("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL;
    END $$;
    CREATE INDEX IF NOT EXISTS "projects_rels_services_id_idx" ON "projects_rels" ("services_id");

    UPDATE "projects" SET "project_kind" = 'client'
      WHERE "project_kind" IS NULL AND "slug" IN ('kofe-bu', 'autobahn', 'kode23', 'baggyweb');
    UPDATE "projects" SET "project_kind" = 'own'
      WHERE "project_kind" IS NULL AND "slug" IN ('noir-river', 'zero-stack');

    INSERT INTO "projects_rels" ("order", "parent_id", "path", "services_id")
    SELECT mapping.sort_order, p.id, 'relatedServices', s.id
    FROM (VALUES
      ('kofe-bu', 'site-vizit', 1),
      ('autobahn', 'design-logo', 1),
      ('kode23', 'design-logo', 1),
      ('baggyweb', 'design-logo', 1),
      ('baggyweb', 'firmennyy-stil', 2)
    ) AS mapping(project_slug, service_slug, sort_order)
    JOIN "projects" p ON p.slug = mapping.project_slug AND p.project_kind = 'client'
    JOIN "services" s ON s.slug = mapping.service_slug
    WHERE NOT EXISTS (
      SELECT 1 FROM "projects_rels" r WHERE r.parent_id = p.id AND r.path = 'relatedServices'
    );
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DELETE FROM "projects_rels" WHERE "path" = 'relatedServices';
    ALTER TABLE "projects_rels" DROP CONSTRAINT IF EXISTS "projects_rels_services_fk";
    DROP INDEX IF EXISTS "projects_rels_services_id_idx";
    ALTER TABLE "projects_rels" DROP COLUMN IF EXISTS "services_id";
    ALTER TABLE "projects" DROP COLUMN IF EXISTS "project_kind";
    DROP TYPE IF EXISTS "public"."enum_projects_project_kind";
  `)
}
