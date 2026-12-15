import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'

const answers = [
  {
    slug: 'dlya-gostinic',
    question: 'Можно подключить модуль бронирования?',
    before: 'Да. Подключаю модуль бронирования, с которым вы уже работаете, — гость выбирает даты и номер прямо на сайте. Если модуля нет, делаю форму заявки на даты.',
    after: 'Да. Подключим вашу систему бронирования, чтобы гость выбирал даты и номер на сайте. Если системы пока нет, добавим форму запроса на нужные даты.',
  },
  {
    slug: 'dlya-ekskursij',
    question: 'Можно принимать предоплату на сайте?',
    before: 'Да, если ваш банк или платёжный сервис работает с вашим регионом. Если нет — делаю запись с подтверждением в мессенджере и оплатой на месте.',
    after: 'Да, если ваш банк или платёжный сервис поддерживает приём платежей в вашем регионе. Также можно настроить запись с подтверждением в мессенджере и оплатой на месте.',
  },
] as const

async function updateAnswers(db: MigrateUpArgs['db'], from: 'before' | 'after', to: 'before' | 'after') {
  for (const answer of answers) {
    await db.execute(sql`
      WITH changed_faq AS (
        UPDATE "landings_faq" AS faq SET "a" = ${answer[to]}
        FROM "landings" AS landing
        WHERE landing."id" = faq."_parent_id" AND landing."slug" = ${answer.slug}
          AND faq."q" = ${answer.question} AND faq."a" = ${answer[from]}
        RETURNING faq."_parent_id"
      )
      UPDATE "landings" SET "updated_at" = now()
      WHERE "id" IN (SELECT "_parent_id" FROM changed_faq);
    `)
  }
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await updateAnswers(db, 'before', 'after')
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await updateAnswers(db, 'after', 'before')
}
