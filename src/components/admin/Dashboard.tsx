import type { Payload } from 'payload'
import { can, type Role } from '@/access/roles'
import { DashSources, DashToday } from './DashToday'
import { DashStats } from './DashStats'

type Props = { payload: Payload; user?: any }

const ADMIN = '/admin'
const TZ = 'Europe/Moscow'
const STATUS: Record<string, string> = { new: 'Новая', progress: 'В работе', won: 'Договор', lost: 'Отказ', spam: 'Спам' }

const ago = (d: string) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 60000))
  if (m < 60) return `${m} мин`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} ч`
  return `${Math.round(h / 24)} дн`
}
const plural = (n: number, one: string, few: string, many: string) => {
  const a = n % 10, b = n % 100
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many
}

/** Панель: что требует внимания сейчас → цифры → посещаемость → откуда заявки */
export async function Dashboard({ payload, user }: Props) {
  const sales = can(user, 'admin', 'manager')
  const content = can(user, 'admin', 'editor')
  const now = new Date()
  const endOfDay = new Date(now.getTime() + 24 * 3600_000).toISOString()
  const month = new Date(now.getTime() - 30 * 86400_000).toISOString()
  const safe = async <T,>(p: Promise<T>, d: T) => p.catch(() => d)
  const none = { totalDocs: 0, docs: [] as any[] }

  const [fresh, calls, monthLeads, monthWon, contracts, latest, drafts, briefs] = await Promise.all([
    sales ? safe(payload.find({ collection: 'leads', where: { status: { equals: 'new' } }, sort: 'createdAt', limit: 1, depth: 0, overrideAccess: true }), none) : none,
    sales ? safe(payload.count({ collection: 'prospects', where: { and: [{ nextAt: { less_than_equal: endOfDay } }, { status: { in: ['contacted', 'interested', 'offer'] } }] }, overrideAccess: true }), none) : none,
    sales ? safe(payload.count({ collection: 'leads', where: { and: [{ createdAt: { greater_than: month } }, { status: { not_equals: 'spam' } }] }, overrideAccess: true }), none) : none,
    sales ? safe(payload.count({ collection: 'leads', where: { and: [{ createdAt: { greater_than: month } }, { status: { equals: 'won' } }] }, overrideAccess: true }), none) : none,
    sales ? safe(payload.count({ collection: 'contracts' as any, where: { status: { in: ['draft', 'sent'] } }, overrideAccess: true }), none) : none,
    sales ? safe(payload.find({ collection: 'leads', sort: '-createdAt', limit: 6, depth: 0, overrideAccess: true }), none) : none,
    content ? safe(payload.count({ collection: 'posts', where: { _status: { equals: 'draft' } }, overrideAccess: true, draft: true } as any), none) : none,
    sales ? safe(payload.count({ collection: 'briefs' as any, where: { status: { equals: 'new' } }, overrideAccess: true }), none) : none,
  ])

  const hour = Number(now.toLocaleString('ru-RU', { timeZone: TZ, hour: '2-digit', hour12: false }))
  const hello = hour < 5 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер'
  const first = String(user?.name || '').trim().split(/\s+/)[0]
  const today = now.toLocaleDateString('ru-RU', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' })

  // «Сейчас важно»: самое срочное — первым
  const focus: { n: number; text: string; sub: string; href: string; cta: string; urgent?: boolean }[] = []
  if (fresh.totalDocs) {
    const oldest = fresh.docs[0]
    const late = oldest && Date.now() - new Date(oldest.createdAt).getTime() > 3600_000
    focus.push({
      n: fresh.totalDocs,
      text: `${plural(fresh.totalDocs, 'заявка ждёт', 'заявки ждут', 'заявок ждут')} ответа`,
      sub: oldest ? `Самая ранняя — ${ago(oldest.createdAt)} назад${late ? ': клиент может уйти к другим' : ''}` : '',
      href: `${ADMIN}/collections/leads?where[status][equals]=new`,
      cta: 'Ответить',
      urgent: late,
    })
  }
  if (calls.totalDocs)
    focus.push({
      n: calls.totalDocs,
      text: `${plural(calls.totalDocs, 'перезвон', 'перезвона', 'перезвонов')} на сегодня`,
      sub: 'Срок следующего контакта наступил',
      href: `${ADMIN}/collections/prospects?where[status][in]=contacted,interested,offer&sort=nextAt`,
      cta: 'Открыть список',
    })
  if (!sales && drafts.totalDocs)
    focus.push({
      n: drafts.totalDocs,
      text: `${plural(drafts.totalDocs, 'черновик статьи', 'черновика статей', 'черновиков статей')}`,
      sub: 'Допишите и опубликуйте',
      href: `${ADMIN}/collections/posts?where[_status][equals]=draft`,
      cta: 'К черновикам',
    })

  const conv = monthLeads.totalDocs ? Math.round((monthWon.totalDocs / monthLeads.totalDocs) * 100) : 0
  const fmt = (d: string) => new Date(d).toLocaleString('ru-RU', { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

  const C: Role[] = ['admin', 'editor']
  const S: Role[] = ['admin', 'manager']
  const actions: [string, string, Role[]][] = [
    ['Новая статья', `${ADMIN}/collections/posts/create`, C],
    ['Новый кейс', `${ADMIN}/collections/projects/create`, C],
    ['Новый договор', `${ADMIN}/collections/contracts`, S],
    ['Ссылка на расчёт для клиента', `${ADMIN}/globals/estimator`, S],
    ['Найти клиентов', `${ADMIN}/collections/prospects`, S],
    ['Цены и услуги', `${ADMIN}/collections/services`, C],
    ['Первый экран главной', `${ADMIN}/globals/home`, C],
  ]

  return (
    <div className="gb-dash">
      <header className="gb-dash__head">
        <h1 className="gb-dash__hello">
          {hello}
          {first ? `, ${first}` : ''}
        </h1>
        <p className="gb-dash__date">{today}</p>
        <nav className="gb-dash__actions" aria-label="Быстрые действия">
          {actions
            .filter((a) => can(user, ...a[2]))
            .map(([t, h]) => (
              <a key={h} href={h} className="gb-chip">
                {t}
              </a>
            ))}
        </nav>
      </header>

      {sales && (
        <section className={`gb-focus${focus.length ? '' : ' is-calm'}`} aria-label="Сейчас важно">
          {focus.length ? (
            focus.map((f) => (
              <a key={f.href} href={f.href} className={`gb-focus__item${f.urgent ? ' is-urgent' : ''}`}>
                <span className="gb-focus__n">{f.n}</span>
                <span className="gb-focus__text">
                  <b>{f.text}</b>
                  {f.sub && <small>{f.sub}</small>}
                </span>
                <span className="gb-focus__cta">{f.cta}</span>
              </a>
            ))
          ) : (
            <div className="gb-focus__calm">
              <b>Срочного нет</b>
              <span>Новые заявки разобраны, перезвонов на сегодня нет. Хорошее время найти новых клиентов или написать статью.</span>
            </div>
          )}
        </section>
      )}

      {sales && (
        <section className="gb-kpi" aria-label="Цифры за 30 дней">
          <a className="gb-kpi__tile" href={`${ADMIN}/collections/leads?where[status][not_equals]=spam`}>
            <span>Заявок за 30 дней</span>
            <b>{monthLeads.totalDocs}</b>
            <small>без спама</small>
          </a>
          <a className="gb-kpi__tile" href={`${ADMIN}/collections/leads?where[status][equals]=won`}>
            <span>Дошли до договора</span>
            <b>{conv} %</b>
            <small>
              {monthWon.totalDocs} из {monthLeads.totalDocs}
            </small>
          </a>
          <a className="gb-kpi__tile" href={`${ADMIN}/collections/contracts`}>
            <span>Договоры в работе</span>
            <b>{contracts.totalDocs}</b>
            <small>черновики и отправленные</small>
          </a>
          <a className="gb-kpi__tile" href={`${ADMIN}/collections/briefs?where[status][equals]=new`}>
            <span>Новые брифы</span>
            <b>{briefs.totalDocs}</b>
            <small>клиент заполнил ТЗ — обсудите</small>
          </a>
        </section>
      )}

      {sales && (
        <div className="gb-dash__two">
          <section className="gb-panel">
            <div className="gb-panel__head">
              <h2>Последние заявки</h2>
              <a href={`${ADMIN}/collections/leads`}>Все заявки</a>
            </div>
            {latest.docs.length ? (
              <ul className="gb-leadlist">
                {latest.docs.map((l: any) => (
                  <li key={l.id}>
                    <a href={`${ADMIN}/collections/leads/${l.id}`}>
                      <b>{l.name || `Заявка №${l.id}`}</b>
                      <span>{l.service || 'Услуга не указана'}</span>
                    </a>
                    <span className={`gb-pill gb-pill--${l.status}`}>{STATUS[l.status] || l.status}</span>
                    <time dateTime={l.createdAt}>{fmt(l.createdAt)}</time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="gb-empty">Заявок пока нет. Они придут сюда со всех форм сайта, а уведомление — в Telegram.</p>
            )}
          </section>
          <DashToday payload={payload} />
        </div>
      )}

      <DashStats payload={payload} />

      {sales && <DashSources payload={payload} />}
    </div>
  )
}
