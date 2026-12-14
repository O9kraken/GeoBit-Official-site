import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

const previousTitle = 'Создание и разработка сайтов под ключ | GeoBit Севастополь'
const localTitle = 'Создание сайтов в Севастополе под ключ | GeoBit'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "home" SET "seo_title" = ${localTitle} WHERE "seo_title" = ${previousTitle};
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "home" SET "seo_title" = ${previousTitle} WHERE "seo_title" = ${localTitle};
  `)
}
