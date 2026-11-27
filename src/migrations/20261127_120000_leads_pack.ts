import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN CREATE TYPE "public"."enum_estimator_features_group" AS ENUM('func', 'integr', 'content', 'promo'); EXCEPTION WHEN duplicate_object THEN null; END $$;
  CREATE TABLE IF NOT EXISTS "lead_settings_templates" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"match" varchar,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS "lead_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"tg_enabled" boolean DEFAULT true,
  	"tg_token" varchar,
  	"tg_chat_id" varchar,
  	"tg_api_base" varchar,
  	"max_enabled" boolean DEFAULT true,
  	"max_token" varchar,
  	"max_chat_id" varchar,
  	"signature" varchar DEFAULT 'Георгий из студии GeoBit',
  	"portfolio_url" varchar DEFAULT 'https://getgeobit.ru/portfolio/',
  	"auto_email" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE IF NOT EXISTS "estimator_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"price" numeric NOT NULL,
  	"days" numeric NOT NULL,
  	"hint" varchar,
  	"pages" numeric DEFAULT 1,
  	"max_pages" numeric DEFAULT 1,
  	"page_price" numeric DEFAULT 0,
  	"page_days" numeric DEFAULT 0
  );
  
  CREATE TABLE IF NOT EXISTS "estimator_features" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"price" numeric NOT NULL,
  	"days" numeric DEFAULT 0,
  	"group" "enum_estimator_features_group" DEFAULT 'func',
  	"types" varchar,
  	"per_page" boolean,
  	"hint" varchar
  );
  
  CREATE TABLE IF NOT EXISTS "estimator_designs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"mult" numeric DEFAULT 1,
  	"days" numeric DEFAULT 0,
  	"hint" varchar
  );
  
  CREATE TABLE IF NOT EXISTS "estimator_speeds" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"price_mult" numeric DEFAULT 1,
  	"days_mult" numeric DEFAULT 1,
  	"hint" varchar
  );
  
  CREATE TABLE IF NOT EXISTS "estimator" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar DEFAULT 'Рассчитайте стоимость сайта',
  	"intro" varchar DEFAULT 'Отметьте, что нужно на сайте, — стоимость и сроки пересчитаются сразу. Это предварительная оценка: точную цену закрепим в договоре после короткого созвона.',
  	"note" varchar DEFAULT 'Цена включает дизайн, адаптив под телефоны, форму заявок с уведомлениями в Telegram, базовую SEO-настройку, Метрику и подключение домена. Домен, хостинг и платные сервисы оплачиваются отдельно.',
  	"spread" numeric DEFAULT 10,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "totp_trust_salt" varchar;
  DO $$ BEGIN ALTER TABLE "lead_settings_templates" ADD CONSTRAINT "lead_settings_templates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."lead_settings"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN ALTER TABLE "estimator_types" ADD CONSTRAINT "estimator_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."estimator"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN ALTER TABLE "estimator_features" ADD CONSTRAINT "estimator_features_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."estimator"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN ALTER TABLE "estimator_designs" ADD CONSTRAINT "estimator_designs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."estimator"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN ALTER TABLE "estimator_speeds" ADD CONSTRAINT "estimator_speeds_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."estimator"("id") ON DELETE cascade ON UPDATE no action; EXCEPTION WHEN duplicate_object THEN null; END $$;
  CREATE INDEX IF NOT EXISTS "lead_settings_templates_order_idx" ON "lead_settings_templates" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "lead_settings_templates_parent_id_idx" ON "lead_settings_templates" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "estimator_types_order_idx" ON "estimator_types" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "estimator_types_parent_id_idx" ON "estimator_types" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "estimator_features_order_idx" ON "estimator_features" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "estimator_features_parent_id_idx" ON "estimator_features" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "estimator_designs_order_idx" ON "estimator_designs" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "estimator_designs_parent_id_idx" ON "estimator_designs" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "estimator_speeds_order_idx" ON "estimator_speeds" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "estimator_speeds_parent_id_idx" ON "estimator_speeds" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "lead_settings_templates" CASCADE;
  DROP TABLE "lead_settings" CASCADE;
  DROP TABLE "estimator_types" CASCADE;
  DROP TABLE "estimator_features" CASCADE;
  DROP TABLE "estimator_designs" CASCADE;
  DROP TABLE "estimator_speeds" CASCADE;
  DROP TABLE "estimator" CASCADE;
  ALTER TABLE "users" DROP COLUMN "totp_trust_salt";
  DROP TYPE "public"."enum_estimator_features_group";`)
}
