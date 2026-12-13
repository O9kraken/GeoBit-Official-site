import config from '@payload-config'
import { getPayload } from 'payload'
import { isBot, recordHit, sourceOf } from '@/lib/site-stats'
import { clientIpFrom, overLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'
const empty = () => new Response(null, { status: 204 })

/** Отметка просмотра с согласия на аналитику. В базе только агрегированные счётчики. */
export async function POST(req: Request) {
  if (!/(?:^|;\s*)gb_consent=v1-a1p[01](?:;|$)/.test(req.headers.get('cookie') || '')) return empty()

  try {
    if (Number(req.headers.get('content-length') || 0) > 2048) return empty()
    const ua = req.headers.get('user-agent') || ''
    if (isBot(ua)) return empty()
    if (overLimit(`hit:${clientIpFrom(req.headers)}`, 120, 10 * 60_000)) return empty()
    const b: any = JSON.parse((await req.text()) || '{}')
    let path = String(b.p || '/').split(/[?#]/)[0].slice(0, 200)
    if (!path.startsWith('/') || /^\/(admin|api|_next|ajax|hit)/.test(path)) return empty()
    if (!path.endsWith('/')) path += '/'
    // личные страницы (договор, ТЗ, КП) не детализируем
    path = path.replace(/^\/(dogovor|tz|kp)\/[^/]+\/$/, '/$1/…/')
    const payload = await getPayload({ config })
    await recordHit(payload, {
      path,
      source: b.v ? sourceOf(String(b.r || ''), b.u ? String(b.u) : undefined) : '',
      visit: Boolean(b.v),
      fresh: Boolean(b.n),
      mobile: /Mobi|Android|iPhone/i.test(ua),
    })
  } catch {}
  return empty()
}
