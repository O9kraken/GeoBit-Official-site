import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Единые цифры и сроки по всему сайту (аудит 27.11.2026):
 * 10+ сайтов, 5+ лет, лендинг за 1–2 недели; без «команды из шести человек».
 * Заменяются только точные старые фразы — если текст в админке уже переписан, он не трогается.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  -- латинская «C» в заголовке страницы «О нас»
  UPDATE "about_page" SET "title" = replace("title", 'Cоздаём', 'Создаём') WHERE "title" LIKE '%Cоздаём%';
  UPDATE "about_page" SET "subtitle" = 'Веб-студия GeoBit: сайты с нуля, напрямую с разработчиком'
    WHERE "subtitle" = 'Веб-студия GeoBit — команда профессионалов с многолетним опытом';
  UPDATE "about_page" SET
    "story_text1" = replace("story_text1", 'За три года мы выросли до команды из шести человек и реализовали более 50 проектов', 'За это время запущено больше 10 сайтов'),
    "story_text2" = replace("story_text2", 'За три года мы выросли до команды из шести человек и реализовали более 50 проектов', 'За это время запущено больше 10 сайтов');
  UPDATE "about_page" SET
    "story_text1" = replace("story_text1", 'интернет-магазинов на WooCommerce', 'интернет-магазинов'),
    "story_text2" = replace("story_text2", 'интернет-магазинов на WooCommerce', 'интернет-магазинов');
  UPDATE "about_page_stats" SET "value" = '10+' WHERE "value" = '19+' AND "label" = 'Проектов';
  UPDATE "about_page_stats" SET "value" = '5+' WHERE "value" = '6+' AND "label" = 'Лет опыта';
  -- карточки услуг: сайт теперь не обязательно на WordPress
  UPDATE "services_features" SET "text" = 'Удобная админка для правок' WHERE "text" = 'Управление на WordPress';
  UPDATE "services_features" SET "text" = 'Удобная админ-панель' WHERE "text" = 'Удобная админ-панель WordPress';
  `)
}

export async function down(_: MigrateDownArgs): Promise<void> {}
