import { type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-postgres'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { toLexical } from '../lib/md-lexical'
import { practice as base } from '../content/spring/practice-1'
import { practice as first } from '../content/spring/practice-2'
import { practice as second } from '../content/spring/practice-3'
import { articles as commerce } from '../content/spring/part-0'
import { articles as planning } from '../content/spring/part-3'
import { articles as design } from '../content/spring/part-6'
import { articles as conversion } from '../content/spring/part-8'
import { questions } from '../content/spring/questions'

const captions: Record<string, string> = {
  hotel: 'Номер с видом на побережье', salon: 'Мастер работает с клиентом в салоне',
  construction: 'Загородный дом с панорамным остеклением', lawyer: 'Обсуждение проекта за рабочим столом',
  cafe: 'Бариста готовит кофе', detailing: 'Автомобиль в студии детейлинга', school: 'Работа за ноутбуком',
  tours: 'Пешеходный маршрут вдоль побережья', photo: 'Студийная фотосъёмка', travel: 'Вид на бухту с террасы',
  dentist: 'Оборудование стоматологического кабинета', logistics: 'Погрузочная площадка и грузовой транспорт',
}

const details: Record<string, [string, string]> = {
  'sajt-dlya-gostevogo-doma': ['hotel', 'Ключ от номера с видом на море'],
  'sajt-dlya-avtoservisa': ['detailing', 'Мастер полирует кузов автомобиля'],
  'sajt-i-152-fz-chek-list': ['lawyer', 'Проверка документов за столом'],
  'otzyvy-klientov-na-sajte': ['construction', 'Согласование изменений на плане объекта'],
  'kartochka-v-yandeks-biznese': ['cafe', 'Кофе и выпечка в меню заведения'],
  'kakie-messendzhery-stavit-na-sajt': ['salon', 'Работа мастера в салоне'],
  'mobilnaya-versiya-sajta-chek-list': ['photo', 'Настройка объектива перед съёмкой'],
  'sajt-k-kurortnomu-sezonu-v-krymu': ['travel', 'Подготовка маршрута у моря'],
  'skorost-sajta-i-zayavki': ['school', 'Проверка сайта за ноутбуком'],
  'inostrannye-servisy-na-sajte-chto-zamenit': ['school', 'Планирование переноса сервисов'],
  'priem-oplaty-na-sajte': ['logistics', 'Подготовка к отгрузке оплаченного заказа'],
  'kak-vybrat-domen-i-ne-poteryat': ['lawyer', 'Проверка данных при оформлении документов'],
  'poisk-po-artikulu-v-magazine': ['logistics', 'Сканирование кода на складе'],
  'proverka-reklamnoj-stranitsy': ['tours', 'Проверка карты перед экскурсией'],
  'stranitsa-uslugi-b2b': ['construction', 'План объекта для оценки работ'],
}

const paragraphs = (text: string) => toLexical(text).root.children
const node = (type: string, children: unknown[], extra = {}) => ({
  type, children, direction: 'ltr', format: '', indent: 0, version: 1, ...extra,
})
const table = (rows: string[][]) => node('table', rows.map((row, index) =>
  node('tablerow', row.map(value => node('tablecell', paragraphs(value), {
    colSpan: 1, rowSpan: 1, headerState: index === 0 ? 1 : 0, backgroundColor: null,
  }))),
))
const photo = (value: number) => ({ type: 'upload', version: 3, relationTo: 'media', value, fields: {}, format: '' })
const day = (date: Date) => new Date(date.getTime() + 10800000).toISOString().slice(0, 10)

export async function up({ payload, req }: MigrateUpArgs) {
  const ids = new Map<string, number>()
  async function upload(file: string, alt: string) {
    const name = path.basename(file)
    const cached = ids.get(name)
    if (cached) return cached
    const found = await payload.find({ collection: 'media', req, depth: 0, limit: 1, where: { filename: { equals: name } } })
    let id = found.docs[0]?.id
    if (!id) {
      const data = await readFile(path.join(process.cwd(), 'public', file))
      id = (await payload.create({ collection: 'media', req, data: { alt }, file: { name, data, mimetype: 'image/webp', size: data.length } })).id
    }
    ids.set(name, id)
    return id
  }
  const picture = async (slug: string, scene: string) => {
    const detail = details[slug]
    if (detail) return photo(await upload('industry-art/' + detail[0] + '-detail.webp', detail[1]))
    return photo(await upload('industry-art/' + scene + '-hero-small.webp', captions[scene]))
  }
  const current = await payload.find({ collection: 'posts', req, draft: true, pagination: false, depth: 0 })
  const bySlug = new Map(current.docs.map(doc => [doc.slug, doc]))
  for (const item of [...base, ...first, ...second]) {
    const doc = bySlug.get(item.slug)
    if (!doc?.content?.root?.children?.length) continue
    const children = [...doc.content.root.children]
    if (children.some(block => block.type === 'heading' && JSON.stringify(block).includes(item.title))) continue
    // Оставляем редакторский текст, ссылки и ручные блоки. Добавляем разбор перед заключением.
    const last = children.map(c => c.type).lastIndexOf('heading')
    const insertAt = last > children.length * 0.6 ? last : children.length
    const additions = [
      ...paragraphs('## ' + item.title + '\n\n' + item.intro),
      table(item.rows), ...paragraphs(item.end),
    ]
    children.splice(insertAt, 0, ...additions)
    const mid = children.findIndex((c, i) => i >= children.length / 3 && c.type === 'heading')
    children.splice(mid < 0 ? insertAt : mid, 0, await picture(item.slug, item.photo))
    const draft = doc._status !== 'published'
    await payload.update({ collection: 'posts', id: doc.id, req, draft, depth: 0,
      data: { content: { ...doc.content, root: { ...doc.content.root, children } }, _status: doc._status } })
  }

  const author = (await payload.find({ collection: 'users', sort: 'createdAt', limit: 1, depth: 0, req })).docs[0]?.id
  const cat = (await payload.find({ collection: 'categories', req, where: { slug: { equals: 'dev' } }, depth: 0 })).docs[0]?.id
  const jobs = await payload.find({ collection: 'payload-jobs', req, pagination: false, depth: 0,
    where: { and: [{ taskSlug: { equals: 'schedulePublish' } }, { completedAt: { exists: false } }] } })
  const taken = new Set(jobs.docs.flatMap(job => {
    const input = job.input as { type?: string; doc?: { relationTo?: string } } | undefined
    return job.waitUntil && input?.type === 'publish' && input.doc?.relationTo === 'posts'
      ? [day(new Date(job.waitUntil))] : []
  }))
  const cursor = new Date()
  cursor.setUTCHours(7, 0, 0, 0)
  function slot() {
    while (cursor.getTime() < Date.now() + 3600000 || ![2, 5].includes(cursor.getUTCDay()) || taken.has(day(cursor))) {
      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }
    taken.add(day(cursor))
    return new Date(cursor)
  }

  for (const [i, article] of [...commerce, ...planning, ...design, ...conversion].entries()) {
    const { title, slug, body, photo: scene, description } = article
    if (bySlug.has(slug)) continue
    const [before, rest] = body.split('!photo')
    const [q, a, q2, a2] = questions[i]
    const content = toLexical(before)
    content.root.children.push(await picture(slug, scene))
    for (const part of rest.trim().split('\n\n')) {
      if (part.startsWith('|')) content.root.children.push(table(part.split('\n').map(line => line.slice(1).split('|'))))
      else content.root.children.push(...paragraphs(part))
    }
    content.root.children.push(...paragraphs('## Вопросы читателей\n\n### ' + q + '\n\n' + a + '\n\n### ' + q2 + '\n\n' + a2))
    const excerpt = description
    const cover = await upload('blog-covers/' + slug + '.webp', title)
    const doc = await payload.create({ collection: 'posts', req, draft: true, depth: 0, data: {
      slug, title, excerpt, cover, author, authorName: 'Георгий', categories: cat ? [cat] : [],
      content: content as any, _status: 'draft', meta: { title, description: excerpt },
    } })
    const waitUntil = slot()
    await payload.jobs.queue({ task: 'schedulePublish', req, waitUntil,
      input: { type: 'publish', doc: { relationTo: 'posts', value: String(doc.id) } } as any })
    payload.logger.info(slug + ' → ' + waitUntil.toISOString())
  }
}

// Не удаляем после отката публикации и версии, которые редактор мог изменить.
export async function down(_: MigrateDownArgs) {}
