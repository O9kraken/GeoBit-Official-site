import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { readFile } from 'node:fs/promises'
import path from 'node:path'

const shots = [
  ['menu', 'Меню с поиском и фильтрами', 'Гость открывает меню по ссылке и сразу видит фотографии, цены и объём порций. Если знает, чего хочет, вводит название в поиске. Если выбирает на месте, переключается между напитками, едой и десертами. Остальные позиции загружаются по кнопке «Показать ещё».'],
  ['season', 'Отдельное меню на сезон', 'Зимние напитки вынесли в отдельный раздел. Сверху можно сразу перейти к чаю, кофе или авторским рецептам. Для одного напитка показали несколько объёмов и цен, чтобы гость мог сравнить варианты без перехода на другую страницу.'],
  ['story', 'История кофейни в Севастополе', 'Здесь гость узнаёт, откуда взялось название «Бу» и почему на логотипе бульдог. Рядом с рассказом разместили фотографии кофейни и короткие факты о двух точках. Так за меню видны люди и место, куда можно прийти.'],
  ['gallery', 'Как выглядит кофейня внутри', 'В галерее чередуются общие планы зала, детали интерьера и фотографии гостей с собаками. По ним можно заранее понять, где сесть за чашкой кофе и можно ли взять с собой питомца.'],
  ['tochki', 'У каждой точки свой маршрут', 'У кофеен на Руднева и на проспекте Генерала Острякова разные часы работы и телефоны. Собрали адрес, расписание и кнопки связи в двух отдельных карточках. Из каждой можно построить маршрут, позвонить или написать именно в эту кофейню.'],
] as const

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const doc = (await payload.find({ collection: 'projects', where: { slug: { equals: 'kofe-bu' } }, req, depth: 1, limit: 1 })).docs[0]
  if (!doc) return

  async function upload(key: string, title: string) {
    const name = 'kofebu-' + key + '.webp'
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: name } }, req, depth: 0, limit: 1 })
    if (existing.docs[0]) return existing.docs[0].id
    const data = await readFile(path.join(process.cwd(), 'public', 'portfolio-seed', name))
    const image = await payload.create({ collection: 'media', req, data: { alt: 'Кофе «Бу» — ' + title },
      file: { name, data, mimetype: 'image/webp', size: data.length } })
    return image.id
  }

  const cover = await upload('cover', 'первый экран сайта кофейни в Севастополе')
  const media = []
  for (const [key, title, text] of shots) {
    const image = await upload(key, title)
    media.push({ image, desc: '<strong>' + title + '</strong>\n\n' + text })
  }
  // Сохраняем дополнительные блоки, если редактор добавил их после первичного импорта.
  for (const row of doc.media || []) {
    const image = typeof row.image === 'number' ? row.image : row.image.id
    const shot = media.find(item => item.image === image)
    if (shot) {
      shot.desc = row.desc ?? shot.desc
    } else if (!/^<strong>(Первый экран сайта кофейни|Электронное меню с категориями)<\/strong>/.test(row.desc || '')) {
      media.push({ image, desc: row.desc || '' })
    }
  }
  await payload.update({ collection: 'projects', id: doc.id, req, depth: 0, data: {
    cover, media,
    excerpt: 'Для двух кофеен в Севастополе мы собрали на одном сайте меню, афишу и адреса. Гости выбирают напитки с телефона, а сотрудники сами меняют цены и фотографии в WordPress.',
    solution: 'Вместо PDF сделали меню с поиском по названию и фильтрами по категориям. В карточке каждой позиции видны фото, цена и размер порции. Сезонные напитки собрали отдельно. На первом экране дали два коротких пути — к меню и к афише. Для каждой кофейни добавили своё расписание, телефон и маршрут. Сотрудники меняют позиции, фотографии и цены в WordPress без помощи разработчика.',
  } })
}

// Оригиналы прежних снимков остаются в медиатеке.
export async function down(_: MigrateDownArgs): Promise<void> {}
