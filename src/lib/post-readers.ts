import { cache } from 'react'
import { sql } from '@payloadcms/db-postgres'
import { payload } from './payload'

// Список и статья используют один запрос на серверный рендер, включая нулевые значения.
export const readerCounts = cache(async () => {
  const p = await payload()
  const counts = new Map<number, number>()
  const { rows } = await p.db.drizzle.execute(sql`
    SELECT post_id, count(*)::int AS n FROM post_readers GROUP BY post_id
  `)
  for (const row of rows) counts.set(Number(row.post_id), Number(row.n))
  return counts
})
