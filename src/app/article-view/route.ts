import { createHmac } from 'node:crypto'
import { sql } from '@payloadcms/db-postgres'
import { payload } from '@/lib/payload'
import { isBot } from '@/lib/site-stats'
import { clientIpFrom, overLimit } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'
const skip = () => new Response(null, { status: 204 })

export async function POST(req: Request) {
  const h = req.headers
  if (!/(?:^|;\s*)gb_consent=v1-a1p[01](?:;|$)/.test(h.get('cookie') || '')) return skip()
  if (h.get('sec-fetch-site') !== 'same-origin' || !h.get('content-type')?.startsWith('application/json')) return skip()
  if (Number(h.get('content-length')) > 240 || isBot(h.get('user-agent') || '')) return skip()
  if (overLimit('article:' + clientIpFrom(h), 90, 600_000)) return skip()
  const data = await req.json().catch(() => null)
  const id = data?.id
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647 || typeof data.token !== 'string'
    || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(data.token)) return skip()

  const p = await payload()
  // Случайная метка в браузере своя для каждой статьи. В БД — только её отпечаток.
  const reader = createHmac('sha256', p.secret).update(id + '/' + data.token).digest('hex')
  await p.db.drizzle.execute(sql`
    INSERT INTO post_readers(post_id, reader)
    SELECT id, ${reader} FROM posts WHERE id = ${id} AND _status = 'published'
    ON CONFLICT DO NOTHING
  `)
  const { rows } = await p.db.drizzle.execute(sql`
    SELECT count(*)::int AS n FROM post_readers WHERE post_id = ${id}
  `)
  return Response.json({ count: rows[0].n }, { headers: { 'Cache-Control': 'no-store' } })
}
