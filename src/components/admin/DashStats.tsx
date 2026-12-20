import type { Payload } from 'payload'
import { readStats } from '@/lib/site-stats'

const n = (x: number) => x.toLocaleString('ru-RU')
const delta = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : a ? 100 : 0)

/** «Посещаемость сайта»: собственный счётчик без cookie (см. lib/site-stats) */
export async function DashStats({ payload }: { payload: Payload }) {
  const s = await readStats(payload)
  if (!s) return null
  const max = Math.max(1, ...s.days.map((d) => d.visits))
  const prevWeek = s.days.slice(-14, -7).reduce((a, d) => a + d.visits, 0)
  const dw = delta(s.sum.week.visits, prevWeek)
  const devTotal = s.devices.reduce((a, [, v]) => a + v, 0)
  const card = (title: string, v: { visits: number; views: number; fresh: number }, extra?: React.ReactNode) => (
    <div className="gb-st__card">
      <span>{title}</span>
      <b>{n(v.visits)}</b>
      <small>
        визитов · {n(v.views)} просмотров{v.fresh ? ` · ${n(v.fresh)} новых` : ''}
      </small>
      {extra}
    </div>
  )
  const list = (title: string, rows: [string, number][], empty: string, href?: (k: string) => string) => (
    <div className="gb-st__list">
      <h4>{title}</h4>
      {rows.length ? (
        <ul>
          {rows.map(([k, v]) => (
            <li key={k}>
              {href ? (
                <a href={href(k)} target="_blank" rel="noopener" title={k}>
                  {k}
                </a>
              ) : (
                <span title={k}>{k}</span>
              )}
              <b>{n(v)}</b>
            </li>
          ))}
        </ul>
      ) : (
        <p className="gb-today__hint">{empty}</p>
      )}
    </div>
  )
  return (
    <>
      <div className="gb-panel__head gb-panel__head--out"><h2>Посещаемость сайта</h2><span>свой счётчик без cookie</span></div>
      <div className="gb-st">
        <div className="gb-st__cards">
          {card('Сегодня', s.sum.today)}
          {card('Вчера', s.sum.yesterday)}
          {card('7 дней', s.sum.week, prevWeek ? <em className={dw >= 0 ? 'is-up' : 'is-down'}>{dw >= 0 ? '▲' : '▼'} {Math.abs(dw)} % к прошлой неделе</em> : null)}
          {card('30 дней', s.sum.month)}
        </div>
        <div className="gb-st__chart" role="img" aria-label="Визиты за 30 дней">
          {s.days.map((d) => (
            <div key={d.day} className="gb-st__bar" title={`${new Date(d.day).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}: ${d.visits} визитов, ${d.views} просмотров`}>
              <i style={{ height: `${Math.max(2, (d.visits / max) * 100)}%` }} />
            </div>
          ))}
        </div>
        <div className="gb-st__axis">
          <span>{new Date(s.days[0].day).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</span>
          <span>сегодня</span>
        </div>
        <div className="gb-st__lists">
          {list('Популярные страницы · 30 дней', s.pages, 'Данные появятся после первых заходов', (k) => k)}
          {list('Откуда приходят', s.sources, 'Пока нет данных')}
          <div className="gb-st__list">
            <h4>Устройства</h4>
            {devTotal ? (
              <ul>
                {s.devices.map(([k, v]) => (
                  <li key={k}>
                    <span>{k}</span>
                    <b>{Math.round((v / devTotal) * 100)} %</b>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="gb-today__hint">Пока нет данных</p>
            )}
            <p className="gb-today__hint">Здесь показаны общие просмотры с согласия на аналитику. В блоге отдельно учитываются уникальные просмотры каждой статьи в одном браузере.</p>
          </div>
        </div>
      </div>
    </>
  )
}
