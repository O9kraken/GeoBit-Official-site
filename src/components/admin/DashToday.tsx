import type { Payload } from 'payload'

const ADMIN = '/admin'
const fmt = (d: string) => new Date(d).toLocaleString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

/** «Сегодня» на панели: кому перезвонить и кто открыл КП (заявки — в блоке «Сейчас важно») */
export async function DashToday({ payload }: { payload: Payload }) {
  const now = new Date()
  const endOfDay = new Date(now.getTime() + 24 * 3600_000).toISOString()
  const weekAgo = new Date(now.getTime() - 7 * 86400_000).toISOString()
  const none = { docs: [] as any[] }
  const [calls, opened] = await Promise.all([
    payload.find({ collection: 'prospects', where: { and: [{ nextAt: { less_than_equal: endOfDay } }, { status: { in: ['contacted', 'interested', 'offer'] } }] }, sort: 'nextAt', limit: 6, depth: 0, overrideAccess: true }).catch(() => none),
    payload.find({ collection: 'prospects', where: { and: [{ kpViewedAt: { greater_than: weekAgo } }, { status: { not_in: ['client', 'rejected', 'skip'] } }] }, sort: '-kpViewedAt', limit: 5, depth: 0, overrideAccess: true }).catch(() => none),
  ])
  const list = (items: { href: string; name: string; meta: string; late?: boolean }[], empty: string) =>
    items.length ? (
      <ul className="gb-todo">
        {items.map((i) => (
          <li key={i.href}>
            <a href={i.href} title={i.name}>
              {i.name}
            </a>
            <span className={i.late ? 'is-late' : ''} title={i.late ? 'Срок прошёл' : undefined}>{i.meta}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="gb-empty">{empty}</p>
    )
  return (
    <section className="gb-panel">
      <div className="gb-panel__head">
        <h2>Перезвонить</h2>
        <a href={`${ADMIN}/collections/prospects?where[status][in]=contacted,interested,offer&sort=nextAt`}>Весь список</a>
      </div>
      {list(
        (calls.docs as any[]).map((p) => ({ href: `${ADMIN}/collections/prospects/${p.id}`, name: p.name, meta: fmt(p.nextAt), late: new Date(p.nextAt) < now })),
        'На сегодня перезвонов нет.',
      )}
      <div className="gb-panel__head gb-panel__head--sub">
        <h2>Открыли КП за неделю</h2>
      </div>
      {list(
        (opened.docs as any[]).map((p) => ({ href: `${ADMIN}/collections/prospects/${p.id}`, name: p.name, meta: fmt(p.kpViewedAt) })),
        'Пока никто не открывал. Когда клиент откроет ссылку на КП, он появится здесь — самое время позвонить.',
      )}
    </section>
  )
}

/** Откуда заявки: страницы сайта и UTM за 90 дней, сколько из них дошло до договора */
export async function DashSources({ payload }: { payload: Payload }) {
  const since = new Date(Date.now() - 90 * 86400_000).toISOString()
  const r = await payload.find({
    collection: 'leads',
    where: { and: [{ createdAt: { greater_than: since } }, { status: { not_equals: 'spam' } }] },
    limit: 5000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
    select: { page: true, utm: true, status: true } as any,
  })
  const map = new Map<string, { n: number; won: number }>()
  for (const l of r.docs as any[]) {
    let key = 'не указано'
    if (l.utm) key = `UTM: ${(String(l.utm).match(/utm_source=([^&\s,;]+)/)?.[1] || String(l.utm).split(/[,&;\s]/)[0]).slice(0, 40)}`
    else if (l.page) {
      try {
        key = new URL(l.page, 'https://getgeobit.ru').pathname
      } catch {
        key = String(l.page).slice(0, 60)
      }
    }
    const v = map.get(key) || { n: 0, won: 0 }
    v.n++
    if (l.status === 'won') v.won++
    map.set(key, v)
  }
  const rows = [...map.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 10)
  const max = Math.max(1, ...rows.map((x) => x[1].n))
  return (
    <section className="gb-src">
      <div className="gb-panel__head gb-panel__head--out"><h2>Откуда заявки за 90 дней</h2></div>
      {rows.length ? (
        <div className="gb-src__list">
          {rows.map(([k, v]) => (
            <div key={k} className="gb-src__row">
              <span className="gb-src__name">
                {k.startsWith('/') ? (
                  <a href={k} target="_blank" rel="noopener">
                    {k === '/' ? 'Главная' : k}
                  </a>
                ) : (
                  k
                )}
              </span>
              <span className="gb-src__bar">
                <i style={{ width: `${(v.n / max) * 100}%` }} />
              </span>
              <span className="gb-src__num">
                {v.n} {v.won ? <em>· {v.won} догов.</em> : null}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="gb-empty">За 90 дней заявок нет — статистика появится с первыми заявками.</p>
      )}
    </section>
  )
}
