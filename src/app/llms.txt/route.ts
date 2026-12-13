import config from '@payload-config'
import { getPayload } from 'payload'
import { SITE_URL, paths, stripTags } from '@/lib/util'
import { getEstimatorConfig } from '@/lib/payload'
import { discountMoneyText, discountPriceField, siteRate, syncRateFaq, syncServiceAnswer, withSiteRate } from '@/lib/site-rates'
import { profileLinks } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const clean = (s?: string | null) => stripTags(s || '').replace(/\s+/g, ' ').trim()

/**
 * llms.txt — «визитка» сайта для ИИ-ассистентов (формат llmstxt.org):
 * кто мы, услуги с ценами, кейсы, статьи и частые вопросы со ссылками.
 */
export async function GET() {
  const p = await getPayload({ config })
  const s: any = await p.findGlobal({ slug: 'seo-settings', depth: 0 }).catch(() => ({}))
  if (s?.llmsEnabled === false) return new Response('Not found', { status: 404 })
  const [site, home, faqPage, services, projects, posts, landings, cfg]: any[] = await Promise.all([
    p.findGlobal({ slug: 'settings', depth: 0 }).catch(() => ({})),
    p.findGlobal({ slug: 'home', depth: 0 }).catch(() => ({})),
    p.findGlobal({ slug: 'faq-page', depth: 0 }).catch(() => ({})),
    p.find({ collection: 'services', limit: 50, depth: 0, sort: 'order' }).then((r) => r.docs),
    p.find({ collection: 'projects', limit: 50, depth: 0, sort: 'order' }).then((r) => r.docs),
    p.find({ collection: 'posts', limit: 100, depth: 0, sort: '-publishedAt', where: { _status: { equals: 'published' } } }).then((r) => r.docs),
    p.find({ collection: 'landings' as any, limit: 100, depth: 0, sort: 'order' }).then((r) => r.docs).catch(() => []),
    getEstimatorConfig(),
  ])
  const visible = (d: any) => !d?.meta?.noindex
  const u = (path: string) => `${SITE_URL}${path}`
  const out: string[] = []
  out.push('# GeoBit — веб-студия', '')
  const intro = clean(s?.llmsIntro) || clean(home?.seo?.answer) || clean(home?.seo?.description) || clean(site?.footerDescription)
  if (intro) out.push(`> ${intro}`, '')
  const contacts = [site?.phone && `телефон ${site.phone}`, site?.email && `email ${site.email}`, site?.telegramUrl && `Telegram ${site.telegramUrl}`, site?.address && `адрес: ${site.address}`].filter(Boolean)
  if (contacts.length) out.push(`Контакты: ${contacts.join(', ')}.`, '')

  out.push(
    '## О студии',
    '',
    '- Основатель — Георгий Каляков, дизайнер и разработчик; делает сайты для бизнеса 5 лет.',
    '- Город: Севастополь. Работаем с бизнесом по всему Крыму (Симферополь, Ялта, Евпатория, Феодосия, Керчь) и удалённо по России.',
    '- Формат работы: договор с фиксированной ценой и сроком, дизайн с нуля без шаблонов, админка для самостоятельного редактирования, базовое SEO под Яндекс, первый месяц поддержки бесплатно.',
    '- Часы работы: пн–пт, 10:00–19:00 по Москве.',
    '',
  )
  const profiles = profileLinks(site)
  if (profiles.length) out.push('Профили компании: ' + profiles.join(', ') + '.', '')

  out.push('## Услуги', '')
  for (const doc of services.filter(visible)) {
    const sv = withSiteRate(doc, cfg)
    const rate = siteRate(cfg, doc.slug)
    const facts = [sv.price && `от ${sv.price}`, sv.duration && `срок от ${sv.duration}`].filter(Boolean).join(', ')
    const about = clean(syncServiceAnswer(sv.meta?.answer, rate, cfg.discountPercent)) || clean(discountMoneyText(sv.meta?.description || sv.shortDesc || sv.excerpt, cfg.discountPercent))
    out.push(`- [${sv.title}](${u(paths.service(sv.slug))})${facts ? ` (${facts})` : ''}: ${about}`)
  }
  out.push('')

  const land = landings.filter(visible)
  if (land.length) {
    out.push('## Города и отрасли', '')
    for (const l of land) {
      const price = discountPriceField(l.price, cfg.discountPercent)
      const facts = [price && `от ${price}`, l.duration && `срок от ${l.duration}`].filter(Boolean).join(', ')
      const about = clean(discountMoneyText(l.meta?.answer || l.meta?.description || l.shortDesc, cfg.discountPercent))
      out.push(`- [${clean(l.cardTitle) || clean(l.title)}](${u(paths.landing(l.slug))})${facts ? ` (${facts})` : ''}: ${about}`)
    }
    out.push('')
  }

  if (projects.length) {
    out.push('## Портфолио', '')
    for (const pr of projects.filter(visible)) out.push(`- [${pr.title}](${u(paths.project(pr.slug))}): ${clean(pr.meta?.description) || clean(pr.excerpt)}`)
    out.push('')
  }
  if (posts.length) {
    out.push('## Статьи', '')
    for (const po of posts.filter(visible)) out.push(`- [${po.title}](${u(paths.post(po.slug))}): ${clean(po.meta?.answer) || clean(po.meta?.description) || clean(po.excerpt)}`)
    out.push('')
  }
  const faq = syncRateFaq(faqPage?.faq?.length ? faqPage.faq : home?.faq || [], cfg).slice(0, 15)
  if (faq.length) {
    out.push('## Частые вопросы', '')
    for (const f of faq) out.push(`### ${clean(f.q)}`, clean(f.a), '')
  }
  out.push('## Страницы', '', `- [О студии](${u('/about/')})`, `- [Контакты](${u('/contacts/')})`, `- [Все вопросы и ответы](${u('/faq/')})`, `- [Блог](${u('/blog/')})`, '')
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, no-cache' } })
}
