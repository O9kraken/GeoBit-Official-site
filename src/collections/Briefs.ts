import type { CollectionConfig, PayloadRequest } from 'payload'
import { addDataAndFileToRequest } from 'payload'
import { randomBytes } from 'node:crypto'
import { can } from '../access/roles'
import { leadSource } from '../lib/lead-source'
import { STEPS, SITE_TYPES, buildTz, tzText, type Answers } from '../lib/brief'
import { tzDocx } from '../lib/brief-doc'
import { parseTz } from '../lib/brief'
import { checkLeadRef } from '../lib/first-message'
import { notifyStaff } from '../lib/notify'
import { SITE } from '../lib/email-layout'
import { clientIpFrom, overLimit } from '../lib/rate-limit'

const err = (msg: string, status = 400) => Response.json({ error: msg }, { status })
const sales = (req: PayloadRequest) => req.user && can(req.user, 'admin', 'manager')

/** Только известные вопросы, строки обрезаны, списки — из коротких строк */
function clean(raw: any): Answers {
  const a: Answers = {}
  if (!raw || typeof raw !== 'object') return a
  for (const s of STEPS)
    for (const q of s.qs) {
      const v = raw[q.id]
      if (q.kind === 'many') {
        if (Array.isArray(v)) a[q.id] = v.map((x) => String(x).slice(0, 40)).slice(0, 30)
      } else if (v != null && v !== '') a[q.id] = String(v).trim().slice(0, q.kind === 'textarea' ? 3000 : 300)
      if ('other' in q && q.other && raw[`${q.id}Other`]) a[`${q.id}Other`] = String(raw[`${q.id}Other`]).trim().slice(0, 500)
    }
  return a
}

const today = () => new Date().toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'long', year: 'numeric' })

async function submit(req: PayloadRequest) {
  const ip = clientIpFrom(req.headers)
  if (overLimit(`brief:${ip}`, 5, 10 * 60_000)) return err('Слишком много отправок, попробуйте через несколько минут', 429)
  await addDataAndFileToRequest(req)
  const b: any = req.data || {}
  // ловушки для ботов: скрытое поле и слишком быстрое заполнение
  // бриф быстрее 20 секунд не заполнить; часы посетителя могут спешить — тогда метка в будущем, это не бот
  const diff = Date.now() / 1000 - Number(b.ts || 0)
  const tooFast = Number.isFinite(Number(b.elapsed)) && b.elapsed !== undefined ? Number(b.elapsed) < 20 : Number(b.ts) > 0 && diff >= 0 && diff < 20
  if (b.website || tooFast) {
    console.warn('[brief-trap]', JSON.stringify({ why: b.website ? 'honeypot' : 'too-fast', elapsed: b.elapsed, diff: Math.round(diff) }))
    return Response.json({ ok: true })
  }
  const answers = clean(b.answers)
  if (!answers.company || !answers.field) return err('Заполните название компании и сферу деятельности')
  const p = req.payload
  let leadId = checkLeadRef(String(b.ref || ''))
  if (leadId) {
    const exists = await p.findByID({ collection: 'leads', id: leadId, depth: 0, overrideAccess: true }).catch(() => null)
    if (!exists) leadId = null
  }
  if (!leadId) {
    const c = b.contact || {}
    const name = String(c.name || '').trim().slice(0, 100)
    const phone = String(c.phone || '').trim().slice(0, 40)
    if (name.length < 2) return err('Укажите имя')
    if (phone.replace(/\D/g, '').length < 10) return err('Проверьте номер телефона')
    if (c.consent !== true && c.consent !== '1') return err('Нужно согласие на обработку персональных данных')
    const settings: any = await p.findGlobal({ slug: 'settings' as any, overrideAccess: true, depth: 0 }).catch(() => ({}))
    const lead: any = await p.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        name,
        phone,
        email: /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(String(c.email || '')) ? String(c.email).trim() : undefined,
        method: ['telegram', 'max', 'call'].includes(c.method) ? c.method : undefined,
        service: `ТЗ: ${SITE_TYPES.find((x) => x.v === answers.type)?.l || 'сайт'}`,
        message: 'Клиент заполнил бриф для технического задания.',
        status: 'new',
        page: '/brif/',
        utm: leadSource(req.headers, b.campaign).utm,
        ip,
        consentAt: new Date().toISOString(),
        consentDoc: settings?.consentDocLabel || '/soglasie-pd/',
      } as any,
    })
    leadId = lead.id
  }
  const tz = buildTz(answers, today())
  const brief: any = await p.create({
    collection: 'briefs' as any,
    overrideAccess: true,
    data: { lead: leadId, company: answers.company, siteType: answers.type || 'unsure', answers, tzText: tzText(tz), token: randomBytes(16).toString('hex'), status: 'new' } as any,
  })
  await notifyStaff(`📋 Заполнен бриф для ТЗ по заявке №${leadId}${answers.type ? ` — ${SITE_TYPES.find((x) => x.v === answers.type)?.l}` : ''}\n${SITE}/admin/collections/briefs/${brief.id}`, p).catch(() => {})
  return Response.json({ ok: true, token: brief.token })
}

async function loadDoc(req: PayloadRequest, where: any) {
  const r = await req.payload.find({ collection: 'briefs' as any, where, limit: 1, depth: 0, overrideAccess: true })
  return r.docs[0] as any
}
async function sendDocx(b: any) {
  const buf = await tzDocx(parseTz(b.tzText || ''))
  const name = `ТЗ_${String(b.company || b.id).replace(/[^\p{L}\p{N}]+/gu, '_').slice(0, 40)}.docx`
  return new Response(new Uint8Array(buf), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="tz.docx"; filename*=UTF-8''${encodeURIComponent(name)}`,
      'Cache-Control': 'no-store',
    },
  })
}

export const Briefs: CollectionConfig = {
  slug: 'briefs',
  labels: { singular: 'Бриф / ТЗ', plural: 'Брифы и ТЗ' },
  admin: {
    useAsTitle: 'company',
    defaultColumns: ['company', 'siteType', 'lead', 'status', 'docs', 'createdAt'],
    description: 'Клиент заполняет бриф на странице /brif/ — из ответов собирается техническое задание. Текст ТЗ можно поправить здесь, Word и страница обновятся.',
    components: { beforeListTable: ['/components/admin/leads/BriefActions#BriefsToolbar'] },
  },
  defaultSort: '-createdAt',
  access: { read: ({ req }) => Boolean(req.user && can(req.user, 'admin', 'manager')), create: () => false },
  endpoints: [
    { path: '/submit', method: 'post', handler: submit },
    {
      path: '/:id/docx',
      method: 'get',
      handler: async (req) => {
        if (!sales(req)) return err('Нет доступа', 403)
        const b = await loadDoc(req, { id: { equals: req.routeParams?.id } })
        return b ? sendDocx(b) : err('Не найдено', 404)
      },
    },
    {
      path: '/doc/:token/docx',
      method: 'get',
      handler: async (req) => {
        const token = String(req.routeParams?.token || '')
        if (!/^[a-f0-9]{32}$/.test(token)) return err('Не найдено', 404)
        const b = await loadDoc(req, { token: { equals: token } })
        return b ? sendDocx(b) : err('Не найдено', 404)
      },
    },
    {
      // пересобрать текст ТЗ из ответов (если правили ответы или хотите отменить ручные правки)
      path: '/:id/rebuild',
      method: 'post',
      handler: async (req) => {
        if (!sales(req)) return err('Нет доступа', 403)
        const b = await loadDoc(req, { id: { equals: req.routeParams?.id } })
        if (!b) return err('Не найдено', 404)
        await req.payload.update({ collection: 'briefs' as any, id: b.id, overrideAccess: true, data: { tzText: tzText(buildTz(b.answers || {}, today())) } as any, req })
        return Response.json({ ok: true })
      },
    },
  ],
  fields: [
    { name: 'docs', label: 'ТЗ', type: 'ui', admin: { components: { Field: '/components/admin/leads/BriefActions#BriefActions', Cell: '/components/admin/leads/BriefActions#BriefCell' } } },
    { type: 'row', fields: [
      { name: 'company', label: 'Компания', type: 'text' },
      { name: 'siteType', label: 'Тип сайта', type: 'select', options: SITE_TYPES.map((o) => ({ label: o.l, value: o.v })) },
    ] },
    { name: 'tzText', label: 'Текст ТЗ', type: 'textarea', admin: { rows: 28, description: 'Строки «1. Раздел» и «1.1. Пункт» — структура документа. Правки сразу попадут в Word и на страницу ТЗ.' } },
    { name: 'answers', label: 'Ответы клиента', type: 'json', admin: { readOnly: true } },
    { name: 'status', label: 'Статус', type: 'select', defaultValue: 'new', options: [
      { label: 'Новый', value: 'new' }, { label: 'Обсудили', value: 'discussed' }, { label: 'Согласовано', value: 'agreed' },
    ], admin: { position: 'sidebar' } },
    { name: 'lead', label: 'Заявка', type: 'relationship', relationTo: 'leads', admin: { position: 'sidebar' } },
    { name: 'token', label: 'Ключ ссылки', type: 'text', index: true, admin: { position: 'sidebar', readOnly: true } },
  ],
}
