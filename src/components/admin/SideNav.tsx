import type { Payload } from 'payload'
import { canSee, ROLE_LABEL, roleOf } from '@/access/roles'
import { SideNavClient, type NavGroup } from './SideNavClient'

/**
 * Боковое меню админки. Вместо стандартного списка «по коллекциям» — разделы по задачам:
 * «Работа» (каждый день), «Сайт» (тексты и страницы), «Настройки» (раз в месяц).
 * Счётчики показывают, где ждут действия.
 */
const C = (slug: string) => `/admin/collections/${slug}`
const G = (slug: string) => `/admin/globals/${slug}`

type Item = { label: string; href: string; icon: string; slug?: string; hint?: string; badge?: 'leads' | 'calls' | 'briefs' }
type Group = { id: string; label: string; items: Item[]; sub?: { id: string; label: string; items: Item[] }[] }

const MAP: Group[] = [
  {
    id: 'work',
    label: 'Работа',
    items: [
      { label: 'Заявки', href: C('leads'), slug: 'leads', icon: 'inbox', badge: 'leads', hint: 'Обращения с сайта' },
      { label: 'Поиск клиентов', href: C('prospects'), slug: 'prospects', icon: 'target', badge: 'calls', hint: 'Холодная база и перезвоны' },
      { label: 'Брифы и ТЗ', href: C('briefs'), slug: 'briefs', icon: 'clipboard', badge: 'briefs' },
      { label: 'Договоры', href: C('contracts'), slug: 'contracts', icon: 'signature' },
      { label: 'Подписчики', href: C('subscribers'), slug: 'subscribers', icon: 'mail' },
      { label: 'SEO-аудит', href: '/admin/seo', slug: 'posts', icon: 'gauge' },
    ],
  },
  {
    id: 'pages',
    label: 'Страницы сайта',
    items: [
      { label: 'Главная', href: G('home'), slug: 'home', icon: 'home' },
      { label: 'Услуги', href: G('services-page'), slug: 'services-page', icon: 'layout' },
      { label: 'Портфолио', href: G('portfolio-page'), slug: 'portfolio-page', icon: 'layout' },
      { label: 'Блог', href: G('blog-page'), slug: 'blog-page', icon: 'layout' },
      { label: 'О студии', href: G('about-page'), slug: 'about-page', icon: 'layout' },
      { label: 'FAQ', href: G('faq-page'), slug: 'faq-page', icon: 'layout' },
      { label: 'Контакты', href: G('contacts-page'), slug: 'contacts-page', icon: 'layout' },
      { label: 'Документы и согласия', href: C('pages'), slug: 'pages', icon: 'scale' },
    ],
  },
  {
    id: 'content',
    label: 'Наполнение',
    items: [
      { label: 'Статьи блога', href: C('posts'), slug: 'posts', icon: 'pen' },
      { label: 'Услуги и цены', href: C('services'), slug: 'services', icon: 'briefcase' },
      { label: 'Кейсы', href: C('projects'), slug: 'projects', icon: 'image' },
      { label: 'Города и отрасли', href: C('landings'), slug: 'landings', icon: 'pin' },
      { label: 'Отзывы', href: C('testimonials'), slug: 'testimonials', icon: 'star' },
      { label: 'Команда', href: C('team'), slug: 'team', icon: 'users' },
      { label: 'Медиафайлы', href: C('media'), slug: 'media', icon: 'images' },
    ],
    sub: [
      {
        id: 'tax',
        label: 'Рубрики и метки',
        items: [
          { label: 'Рубрики блога', href: C('categories'), slug: 'categories', icon: 'tag' },
          { label: 'Метки статей', href: C('tags'), slug: 'tags', icon: 'tag' },
          { label: 'Группы услуг', href: C('service-categories'), slug: 'service-categories', icon: 'tag' },
          { label: 'Группы кейсов', href: C('portfolio-categories'), slug: 'portfolio-categories', icon: 'tag' },
        ],
      },
    ],
  },
  {
    id: 'sales-setup',
    label: 'Настройка продаж',
    items: [
      { label: 'Уведомления и первое сообщение', href: G('lead-settings'), slug: 'lead-settings', icon: 'bell' },
      { label: 'Квиз расчёта для клиента', href: G('estimator'), slug: 'estimator', icon: 'sparkles' },
      { label: 'Шаблоны договоров', href: C('contract-templates'), slug: 'contract-templates', icon: 'copy' },
      { label: 'Реквизиты для договоров', href: G('contract-settings'), slug: 'contract-settings', icon: 'card' },
    ],
  },
  {
    id: 'site-setup',
    label: 'Настройки сайта',
    items: [
      { label: 'Контакты, соцсети, счётчики', href: G('settings'), slug: 'settings', icon: 'gear' },
      { label: 'SEO и ИИ-поиск', href: G('seo-settings'), slug: 'seo-settings', icon: 'search' },
      { label: 'Меню сайта', href: G('navigation'), slug: 'navigation', icon: 'menu' },
      { label: 'Старый калькулятор (архив)', href: G('calculator'), slug: 'calculator', icon: 'calc' },
      { label: 'Редиректы', href: C('redirects'), slug: 'redirects', icon: 'redirect' },
      { label: 'Пользователи и роли', href: C('users'), slug: 'users', icon: 'shield' },
      { label: 'История изменений', href: C('audit-log'), slug: 'audit-log', icon: 'history' },
    ],
  },
]

export async function SideNav({ payload, user }: { payload?: Payload; user?: any }) {
  if (!user) return null
  const see = (i: Item) => !i.slug || canSee(user, i.slug)
  const count = async (collection: any, where: any) => {
    try {
      return payload ? (await payload.count({ collection, where, overrideAccess: true })).totalDocs : 0
    } catch {
      return 0
    }
  }
  const sales = canSee(user, 'leads')
  const endOfDay = new Date(Date.now() + 24 * 3600_000).toISOString()
  const [leads, calls, briefs] = sales
    ? await Promise.all([
        count('leads', { status: { equals: 'new' } }),
        count('prospects', { and: [{ nextAt: { less_than_equal: endOfDay } }, { status: { in: ['contacted', 'interested', 'offer'] } }] }),
        count('briefs', { status: { equals: 'new' } }),
      ])
    : [0, 0, 0]
  const badges = { leads, calls, briefs }

  const groups: NavGroup[] = MAP.map((g) => ({
    id: g.id,
    label: g.label,
    items: g.items.filter(see).map(({ slug, badge, ...i }) => ({ ...i, badge: badge ? badges[badge] : 0, hot: badge === 'leads' })),
    sub: (g.sub || [])
      .map((s) => ({ id: s.id, label: s.label, items: s.items.filter(see).map(({ slug, badge, ...i }) => ({ ...i, badge: 0, hot: false })) }))
      .filter((s) => s.items.length),
  })).filter((g) => g.items.length || g.sub.length)

  const role = roleOf(user)
  return (
    <SideNavClient
      groups={groups}
      role={role && role !== 'admin' ? ROLE_LABEL[role] : ''}
      name={user.name || user.email}
    />
  )
}
