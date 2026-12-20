import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const cases = [
  {
    slug: 'faza', title: 'ФАЗА — сайт арт-резиденции', client: 'Арт-резиденция «ФАЗА»',
    categoryLabel: 'В разработке · сайт арт-резиденции', url: 'https://faza.getgeobit.ru/',
    excerpt: 'Проект в работе. На сайте севастопольской арт-резиденции художники знакомятся с мастерской, находят встречи и записываются на консультации к кураторам.',
    challenge: 'Помочь новому участнику разобраться, чем открытая встреча отличается от лаборатории, как попасть в мастерскую и где показать свои работы.',
    solution: 'Собрал сайт как рабочий стол художника. Крупная типографика, бумажные карточки и фотографии мастерской знакомят с атмосферой резиденции. На первом экране видна ближайшая встреча, а в афише есть переходы к подробностям и записи.',
    key: 'phase', service: 'corp-site', order: -2,
    screens: [
      [0, 'Главная страница', 'Лист с названием резиденции реагирует на движение мыши. Рядом с фотографиями и датой ближайшей встречи оставлены два пути — к записи и к кураторской поддержке.'],
      [1500, 'Знакомство с мастерской', 'Фотографии помещения и работ соседствуют с короткой историей проекта. Год открытия и число смен помогают понять, как давно работает резиденция.'],
      [2580, 'Доска форматов', 'За каждым листком стоит отдельный формат. Перед переходом видны периодичность, условия участия и стоимость.'],
      [4350, 'Афиша по датам', 'Когда участник уже знает, в какой день свободен, ему проще пройти по списку событий. Дата и название ведут к подробной программе.'],
    ],
  },
  {
    slug: 'autobahn-site', title: 'Автобан — интернет-магазин автотоваров', client: 'Автобан',
    categoryLabel: 'Интернет-магазин · работа в Webbay', url: 'https://autobahn-crimea.ru/',
    excerpt: 'Разработал сайт «Автобана» во время работы в Webbay. В магазине можно подобрать автотовары, сравнить позиции, увидеть наличие и собрать корзину.',
    challenge: 'Помочь покупателю найти запчасти и расходные материалы в большом каталоге. Одни посетители приходят за конкретным товаром, другие выбирают между несколькими вариантами.',
    solution: 'При разработке сайта связал каталог с быстрыми переходами к популярным группам товаров. В карточках видны цена за единицу, наличие и кнопки покупки. Из шапки доступны сравнение, избранное и корзина. Ниже показан текущий вид магазина.',
    key: 'autobahn', service: 'shops', order: -1,
    screens: [
      [0, 'Главная и навигация', 'Основные разделы каталога вынесены в шапку. Из баннера с моторными маслами можно сразу перейти к выбору товара.'],
      [1670, 'Карточки с остатками', 'Покупатель видит фасовку, цену и доступное количество. Кнопки позволяют изменить число единиц и добавить товар в корзину, оставаясь в списке.'],
      [3480, 'Тематические подборки', 'Масла, автохимия и инструменты сгруппированы по задаче покупателя. Фотографии помогают узнать подходящую категорию ещё до чтения подробных характеристик.'],
    ],
  },
] as const

export async function up({ payload, req }: MigrateUpArgs) {
  async function upload(file: string, alt: string) {
    const name = path.basename(file)
    const found = await payload.find({ collection: 'media', req, where: { filename: { equals: name } }, limit: 1, depth: 0 })
    if (found.docs[0]) return found.docs[0].id
    const data = await readFile(path.join(process.cwd(), 'public', file))
    return (await payload.create({ collection: 'media', req, data: { alt }, file: { name, data, mimetype: 'image/webp', size: data.length } })).id
  }

  const about = await payload.findGlobal({ slug: 'about-page', req, depth: 1 })
  const previous = typeof about.storyImage === 'object' && about.storyImage?.filename
  if (!about.storyImage || (previous && /^ChatGPT-Image-8-.*2026-.*04_50_19/i.test(previous))) {
    const storyImage = await upload('legacy/img/geobit-workspace.webp', 'Георгий за разработкой сайта — иллюстрация GeoBit')
    await payload.updateGlobal({ slug: 'about-page', req, data: { storyImage } })
  }

  const category = (await payload.find({ collection: 'portfolio-categories', where: { slug: { equals: 'develop' } }, req, depth: 0 })).docs[0]
  for (const { screens, key, service, ...info } of cases) {
    const existing = await payload.find({ collection: 'projects', where: { slug: { equals: info.slug } }, req, depth: 0 })
    if (existing.totalDocs) continue
    const related = (await payload.find({ collection: 'services', where: { slug: { equals: service } }, req, depth: 0 })).docs[0]
    const media = []
    for (const [y, title, text] of screens) {
      const image = await upload('portfolio-seed/' + key + '-' + y + '.webp', info.title + ' — ' + title)
      media.push({ image, desc: '<strong>' + title + '</strong>\n\n' + text })
    }
    await payload.create({ collection: 'projects', req, data: {
      ...info, projectKind: 'client', isFeatured: true, cover: media[0].image, media: media.slice(1),
      categories: category ? [category.id] : [], relatedServices: related ? [related.id] : [],
      publishedAt: new Date().toISOString(), meta: { title: info.title + ' | GeoBit', description: info.excerpt },
    } })
  }
}

// После запуска записи принадлежат редактору, откат не удаляет его фото и видео.
export async function down(_: MigrateDownArgs) {}
