import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { mergeConfig, rubles } from '../lib/estimator'
import { homeCopy, homeDescription, homeSubtitle, hubDescription, seoDescription, serviceHeadings } from '../lib/page-copy'
import { siteRate, startingRubles, withSiteRate } from '../lib/site-rates'

const clean = (value?: string | null) => (value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const previousSubtitle = 'Лендинги от 29 900 ₽ и корпоративные сайты от 79 900 ₽. Дизайн с нуля, цена и сроки в договоре, первый месяц поддержки — бесплатно'
const previousLead = 'SEO-продвижение — это системная работа над сайтом, чтобы он стабильно показывался в поиске по запросам ваших клиентов. Не разовая «оптимизация», а ежемесячное движение вверх: техника, тексты, ссылки и поведенческие. Вы видите рост трафика и заявок в отчётах, а не верите на слово.'

// Обновляем штатные тексты один раз. После переноса редактор может вернуть даже старый H1.
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const cfg = mergeConfig(await payload.findGlobal({ slug: 'estimator', req, depth: 0 }))
  const landing = siteRate(cfg, 'landing-page')
  const h = await payload.findGlobal({ slug: 'home', req, depth: 0 })
  const data: Partial<typeof h> = {}
  if (clean(h.heroTitle1) === 'Сайты для бизнеса' && clean(h.heroTitle2).toLowerCase() === 'в севастополе и крыму') {
    data.heroTitle1 = homeCopy.heroTitle1
    data.heroTitle2 = homeCopy.heroTitle2
  }
  if (!clean(h.heroSubtitle) || clean(h.heroSubtitle).replace(/\.$/, '') === previousSubtitle) {
    data.heroSubtitle = homeSubtitle(null, landing, siteRate(cfg, 'corp-site'), cfg.discountPercent)
  }
  if (!clean(h.servicesTitle) || clean(h.servicesTitle) === 'Выбери путь для начала развития своего бизнеса') {
    data.servicesTitle = homeCopy.servicesTitle
  }
  if (!h.servicesDesc) data.servicesDesc = homeCopy.servicesDesc
  else if (/лендинга за 1[–-]2 недели/i.test(h.servicesDesc)) data.servicesDesc = h.servicesDesc.replace(/лендинга за 1[–-]2 недели/gi, 'лендинга')
  if (!h.seo?.description || clean(h.seo.description) === 'Разрабатываем сайты под ключ в Севастополе — лендинги, корпоративные сайты и интернет-магазины. Посмотрите работы GeoBit и рассчитайте стоимость своего проекта.') {
    data.seo = { ...h.seo, description: homeDescription(landing) }
  }
  if (Object.keys(data).length) await payload.updateGlobal({ slug: 'home', data, req, depth: 0 })

  const hub = (await payload.find({ collection: 'landings', where: { slug: { equals: 'krym' } }, limit: 1, req, depth: 0 })).docs[0]
  if (hub && (!hub.meta?.description || clean(hub.meta.description) === 'Цены и сроки разработки сайтов в Крыму. Сравните лендинг, сайт-визитку, корпоративный сайт и интернет-магазин. Рассчитайте стоимость и посмотрите клиентские кейсы.')) {
    await payload.update({ collection: 'landings', id: hub.id, req, depth: 0,
      data: { meta: { ...hub.meta, description: hubDescription(landing && rubles(landing.price)) } } })
  }

  const services = await payload.find({ collection: 'services', where: { slug: { in: ['landing-page', 'seo-prodvizhenie'] } }, req, depth: 0 })
  for (const s of services.docs) {
    const patch: Partial<typeof s> = {}
    const seo = s.slug === 'seo-prodvizhenie'
    if (!s.heading && (seo ? clean(s.title) === 'SEO-продвижение' : /^landing[ -]page$/i.test(clean(s.title)))) {
      patch.heading = serviceHeadings[s.slug]
    }
    if (seo) {
      if (!s.shortDesc || clean(s.shortDesc) === previousLead) {
        patch.shortDesc = 'Помогаем бизнесу в Севастополе, Симферополе и других городах Крыма привлекать клиентов из Яндекса и Google.'
      }
      const meta = { ...s.meta }
      if (!meta.title || clean(meta.title) === 'Продвижение сайта в Севастополе и Крыму — SEO в Яндексе | GeoBit') {
        meta.title = 'SEO-продвижение сайтов в Крыму и Севастополе | GeoBit'
      }
      if (!meta.description || clean(meta.description) === 'SEO-продвижение сайта в Яндексе и Google: аудит, семантика, тексты, техника и ежемесячный отчёт в Метрике. Белые методы, без накруток. От 18 000 ₽/мес.') {
        const amount = startingRubles(withSiteRate(s, cfg).price)
        meta.description = seoDescription(amount == null ? undefined : rubles(amount))
      }
      if (!meta.answer || clean(meta.answer) === 'SEO-продвижение в GeoBit — от 18 000 ₽ в месяц. Первые результаты в Яндексе обычно видны через 2–3 месяца работы: техническая оптимизация, семантика, тексты и отчёты.') {
        meta.answer = 'Проверим спрос в вашем городе и доработаем страницы услуг. Каждый месяц покажем, что изменили и сколько обращений из поиска зафиксировала Метрика.'
      }
      if (meta.title !== s.meta?.title || meta.description !== s.meta?.description || meta.answer !== s.meta?.answer) patch.meta = meta
      const ex = { ...s.explainer }
      if (clean(ex.title) === 'Что такое SEO-продвижение?') ex.title = 'Как клиент находит вашу услугу'
      if (ex.text) {
        const lead = 'Например, владелец машины ищет «полировка кузова в Севастополе». На странице услуги ему нужны цена для его класса автомобиля, фотографии работ, адрес и запись. Проверяем, какую страницу показывает поиск, и помогаем человеку дойти до записи.'
        const paragraph = /<p\b[^>]*>([\s\S]*?)<\/p>/i.exec(ex.text)
        const first = paragraph?.[1] || ex.text.split(/\n\s*\n/)[0]
        if (clean(first).includes('купить диван в Мурманске')) ex.text = ex.text.replace(first, lead)
      }
      if (ex.title !== s.explainer?.title || ex.text !== s.explainer?.text) patch.explainer = ex
    }
    if (Object.keys(patch).length) await payload.update({ collection: 'services', id: s.id, data: patch, req, depth: 0 })
  }
}

// Откат кода не должен затирать последующие изменения редактора.
export async function down(_: MigrateDownArgs): Promise<void> {}
