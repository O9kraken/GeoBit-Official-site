import type { Payload } from 'payload'
import { sql } from '@payloadcms/db-postgres'

/* Собственный счётчик посещений: без cookie, без IP и без идентификаторов посетителей.
   В базе — только суммы по дням: просмотры, визиты, новые посетители, страницы, источники, устройства.
   Таблица site_hits создаётся миграцией 20261127_140000_site_stats. */

const SELF = /(^|\.)getgeobit\.ru$|^localhost$/
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|curl|wget|python|httpclient|axios|node-fetch|yandex\.com\/bots|scan|uptime/i

export function sourceOf(ref: string, utm?: string) {
  if (utm) return `Реклама/UTM: ${utm.slice(0, 40)}`
  if (!ref) return 'Прямые заходы'
  let host = ''
  try {
    host = new URL(ref).hostname.replace(/^www\./, '')
  } catch {
    return 'Прямые заходы'
  }
  if (SELF.test(host)) return ''
  if (/yandex\.[a-z]+$|ya\.ru$/.test(host)) return /maps/.test(ref) ? 'Яндекс Карты' : 'Яндекс'
  if (/google\./.test(host)) return 'Google'
  if (/2gis\./.test(host)) return '2ГИС'
  if (/t\.me$|telegram/.test(host)) return 'Telegram'
  if (/max\.ru$/.test(host)) return 'MAX'
  if (/vk\.com$|vk\.ru$/.test(host)) return 'ВКонтакте'
  if (/bing\.|duckduckgo|mail\.ru|rambler/.test(host)) return 'Другие поисковики'
  return host.slice(0, 60)
}

export const isBot = (ua: string) => !ua || BOT.test(ua)

const msk = (d = new Date()) => new Date(d.getTime() + 3 * 3600_000).toISOString().slice(0, 10)

export async function recordHit(payload: Payload, h: { path: string; source: string; visit: boolean; fresh: boolean; mobile: boolean }) {
  const day = msk()
  const rows: [string, string][] = [['total', 'views'], ['page', h.path]]
  if (h.visit) {
    rows.push(['total', 'visits'], ['dev', h.mobile ? 'Смартфоны' : 'Компьютеры'])
    if (h.source) rows.push(['src', h.source])
  }
  if (h.fresh) rows.push(['total', 'new'])
  const values = sql.join(
    rows.map(([k, v]) => sql`(${day}::date, ${k}, ${v}, 1)`),
    sql`, `,
  )
  await (payload.db as any).drizzle.execute(sql`insert into site_hits (day, kind, key, n) values ${values} on conflict (day, kind, key) do update set n = site_hits.n + 1`)
}

export type Stats = {
  days: { day: string; visits: number; views: number }[]
  sum: Record<'today' | 'yesterday' | 'week' | 'month', { visits: number; views: number; fresh: number }>
  pages: [string, number][]
  sources: [string, number][]
  devices: [string, number][]
}

export async function readStats(payload: Payload): Promise<Stats | null> {
  const db = (payload.db as any).drizzle
  try {
    const since = msk(new Date(Date.now() - 29 * 86400_000))
    const totals: any = await db.execute(sql`select day::text as day, key, sum(n)::int as n from site_hits where kind = 'total' and day >= ${since}::date group by day, key`)
    const tops: any = await db.execute(sql`select kind, key, sum(n)::int as n from site_hits where kind in ('page','src','dev') and day >= ${since}::date group by kind, key order by n desc`)
    const rows = (totals.rows || totals) as { day: string; key: string; n: number }[]
    const top = (tops.rows || tops) as { kind: string; key: string; n: number }[]
    const days: Stats['days'] = []
    for (let i = 29; i >= 0; i--) {
      const d = msk(new Date(Date.now() - i * 86400_000))
      days.push({ day: d, visits: rows.find((r) => r.day === d && r.key === 'visits')?.n || 0, views: rows.find((r) => r.day === d && r.key === 'views')?.n || 0 })
    }
    const span = (n: number) => {
      const set = new Set(days.slice(-n).map((d) => d.day))
      const pick = (k: string) => rows.filter((r) => set.has(r.day) && r.key === k).reduce((s, r) => s + r.n, 0)
      return { visits: pick('visits'), views: pick('views'), fresh: pick('new') }
    }
    const yset = days[days.length - 2]?.day
    const y = { visits: rows.find((r) => r.day === yset && r.key === 'visits')?.n || 0, views: rows.find((r) => r.day === yset && r.key === 'views')?.n || 0, fresh: rows.find((r) => r.day === yset && r.key === 'new')?.n || 0 }
    const list = (k: string, n: number) => top.filter((r) => r.kind === k).slice(0, n).map((r) => [r.key, r.n] as [string, number])
    return { days, sum: { today: span(1), yesterday: y, week: span(7), month: span(30) }, pages: list('page', 8), sources: list('src', 8), devices: list('dev', 3) }
  } catch {
    return null
  }
}

/** Старше 13 месяцев — удаляем (вызывается из ежедневной уборки) */
export async function pruneStats(payload: Payload) {
  await (payload.db as any).drizzle.execute(sql`delete from site_hits where day < (current_date - interval '400 days')`).catch(() => {})
}
