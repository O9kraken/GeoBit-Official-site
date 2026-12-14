import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

const hub = [
  {
    short: 'Делаю сайты для бизнеса по всему полуострову: от Севастополя до Керчи. Лендинги от 29 900 ₽, корпоративные сайты от 79 900 ₽, дизайн с нуля и месяц поддержки бесплатно.',
    title: 'Создание сайтов в Крыму под ключ — от 29 900 ₽ | GeoBit',
    description: 'Разработка сайтов для бизнеса Крыма: Севастополь, Симферополь, Ялта, Евпатория, Феодосия, Керчь. Дизайн с нуля, SEO под Яндекс, договор, от 29 900 ₽.',
  },
  {
    short: 'Разрабатываем сайты под ключ для бизнеса в Севастополе и по всему Крыму. Выберите формат, посмотрите цену и срок или рассчитайте стоимость с нужными функциями.',
    title: 'Создание сайтов в Крыму под ключ — цены и сроки | GeoBit',
    description: 'Цены и сроки разработки сайтов в Крыму. Сравните лендинг, сайт-визитку, корпоративный сайт и интернет-магазин. Рассчитайте стоимость и посмотрите клиентские кейсы.',
  },
] as const

const transport = [
  {
    short: 'Сайт для перевозчика: калькулятор стоимости, автопарк, направления, заявка на перевозку за минуту. Клиент сразу видит цену и звонит вам, а не следующему в выдаче.',
    title: 'Создание сайта для грузоперевозок — от 29 900 ₽ | GeoBit',
    description: 'Сайт для грузоперевозок и транспортной компании: калькулятор стоимости, автопарк, страницы направлений, заявка за минуту, условия для бизнеса. От 29 900 ₽.',
    faq: 'Лендинг с калькулятором и заявкой — от 29 900 ₽. Сайт транспортной компании с автопарком, услугами и страницами направлений — от 79 900 ₽.',
  },
  {
    short: 'Сделаем сайт, на котором заказчик сможет посмотреть автопарк и направления, оставить телефон и указать маршрут. По вашим тарифам можем добавить расчёт стоимости перевозки.',
    title: 'Сайт для грузоперевозок и транспортной компании | GeoBit',
    description: 'Разработка сайтов для перевозчиков: автопарк, страницы маршрутов, заявки диспетчеру. Посмотрите базовую цену или рассчитайте сайт с калькулятором перевозки.',
    faq: 'Базовая цена лендинга с формой заявки указана на первом экране. Калькулятор перевозки и дополнительные страницы можно добавить в расчёт. Точную стоимость фиксируем после согласования задания.',
  },
] as const

async function updateCopy(db: MigrateUpArgs['db'], from: 0 | 1, to: 0 | 1) {
  for (const [slug, copy] of [['krym', hub], ['dlya-gruzoperevozok', transport]] as const) {
    const previous = copy[from]
    const next = copy[to]
    await db.execute(sql`
      UPDATE "landings" SET
        "short_desc" = CASE WHEN "short_desc" = ${previous.short} THEN ${next.short} ELSE "short_desc" END,
        "meta_title" = CASE WHEN "meta_title" = ${previous.title} THEN ${next.title} ELSE "meta_title" END,
        "meta_description" = CASE WHEN "meta_description" = ${previous.description} THEN ${next.description} ELSE "meta_description" END
      WHERE "slug" = ${slug};
    `)
  }
  await db.execute(sql`
    UPDATE "landings_faq" AS f SET "a" = ${transport[to].faq}
    FROM "landings" AS l
    WHERE l."id" = f."_parent_id" AND l."slug" = 'dlya-gruzoperevozok'
      AND f."q" = 'Сколько стоит сайт для грузоперевозок?' AND f."a" = ${transport[from].faq};
  `)
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await updateCopy(db, 0, 1)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await updateCopy(db, 1, 0)
}
