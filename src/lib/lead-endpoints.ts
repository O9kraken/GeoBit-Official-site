import type { Endpoint, Payload, PayloadRequest } from 'payload'
import { addDataAndFileToRequest } from 'payload'
import { can, isAdmin } from '../access/roles'
import { SITE } from './email-layout'
import { channels, maxSend, notifyStaff, telegramSend } from './notify'
import { checkLeadRef, greeting, leadRef, pickTemplate, renderFirst } from './first-message'
import { estimate, mergeConfig, summary, type EChoice } from './estimator'
import { withSiteRate } from './site-rates'
import { overLimit, clientIpFrom } from './rate-limit'

const err = (msg: string, status = 400) => Response.json({ error: msg }, { status })
const body = async (req: PayloadRequest) => {
  await addDataAndFileToRequest(req)
  return (req.data || {}) as any
}

/** Тип сайта для ссылки на квиз — по названию услуги в заявке */
export const estimatorType = (service?: string | null) => {
  const s = String(service || '').toLowerCase()
  if (/магазин/.test(s)) return 'shop'
  if (/корпоратив/.test(s)) return 'corp'
  if (/лендинг|landing/.test(s)) return 'landing'
  if (/визитк/.test(s)) return 'vizitka'
  return ''
}

/** «от 50 000 ₽», «14 дней» — из карточки услуги, название которой встречается в заявке */
async function servicePrice(payload: Payload, service?: string | null) {
  const s = String(service || '').toLowerCase()
  if (!s) return {}
  const r = await payload.find({ collection: 'services', limit: 50, depth: 0, overrideAccess: true, pagination: false })
  const hit = (r.docs as any[]).find((x) => s.includes(String(x.title || '').toLowerCase().replace(/-page$/, '')) || (estimatorType(x.title) && estimatorType(x.title) === estimatorType(s)))
  if (!hit) return {}
  const rawConfig = await payload.findGlobal({ slug: 'estimator', overrideAccess: true, depth: 0 }).catch(() => undefined)
  const current = withSiteRate(hit, mergeConfig(rawConfig))
  const price = String(current.price || '').trim()
  return { price: price ? price.replace(/^от\s*/i, '') : undefined, days: current.duration || undefined }
}

export async function firstMessageFor(payload: Payload, lead: any) {
  const p = payload
  const [g, site]: any[] = await Promise.all([
    p.findGlobal({ slug: 'lead-settings' as any, overrideAccess: true, depth: 0 }).catch(() => ({})),
    p.findGlobal({ slug: 'settings' as any, overrideAccess: true, depth: 0 }).catch(() => ({})),
  ])
  const tpl = pickTemplate(g?.templates, lead.service)
  const sp = await servicePrice(payload, lead.service)
  const type = estimatorType(lead.service)
  const q = new URLSearchParams({ ...(type ? { type } : {}), ref: leadRef(lead.id) })
  const link = `${SITE}/raschet/?${q}`
  const briefLink = `${SITE}/brif/?${q}`
  const service = String(lead.service || '').split(',')[0].trim()
  const text = renderFirst(tpl.text, {
    приветствие: greeting(lead.name),
    подпись: g?.signature || 'Георгий из студии GeoBit',
    услуга: service || 'сайт',
    по_услуге: service ? ` на «${service}»` : '',
    цена_от: sp.price || 'обсудим после пары вопросов',
    срок: sp.days || 'нескольких дней',
    ссылка_расчёт: link,
    ссылка_бриф: briefLink,
    портфолио: g?.portfolioUrl || `${SITE}/portfolio/`,
    телефон: site?.phone || '',
  })
  return { text, template: tpl.title || '', link, briefLink }
}

const leadId = (req: PayloadRequest) => String(req.routeParams?.id || '')

export const leadEndpoints: Endpoint[] = [
  {
    // текст первого сообщения клиенту по заявке
    path: '/:id/first-message',
    method: 'get',
    handler: async (req) => {
      if (!req.user || !can(req.user, 'admin', 'manager')) return err('Нет доступа', 403)
      const lead: any = await req.payload.findByID({ collection: 'leads', id: leadId(req), depth: 0, overrideAccess: true }).catch(() => null)
      if (!lead) return err('Заявка не найдена', 404)
      return Response.json(await firstMessageFor(req.payload, lead))
    },
  },
  {
    // найти chat_id: последние диалоги бота (нужно сначала написать боту /start)
    path: '/notify/find-chat',
    method: 'post',
    handler: async (req) => {
      if (!isAdmin(req.user)) return err('Только администратор', 403)
      const b = await body(req)
      const ch = await channels(req.payload, true)
      const found: { id: string; title: string }[] = []
      try {
        if (b.channel === 'tg') {
          const token = String(b.token || ch.tg.token || '').trim()
          if (!token) return err('Сначала вставьте токен бота')
          const base = String(b.base || ch.tg.base).replace(/\/$/, '')
          const r = await fetch(`${base}/bot${token}/getUpdates?limit=50`, { signal: AbortSignal.timeout(10000) })
          const j: any = await r.json().catch(() => ({}))
          if (!r.ok || !j.ok) return err(j?.description === 'Unauthorized' ? 'Токен не подошёл — проверьте, что скопировали его целиком' : `Telegram ответил: ${j?.description || r.status}`)
          for (const u of j.result || []) {
            const c = (u.message || u.edited_message || u.channel_post || u.my_chat_member)?.chat
            if (c && !found.some((x) => x.id === String(c.id))) found.push({ id: String(c.id), title: c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || c.username || String(c.id) })
          }
        } else {
          const token = String(b.token || ch.max.token || '').trim()
          if (!token) return err('Сначала вставьте токен бота')
          const r = await fetch(`${ch.max.base}/updates?limit=100&timeout=0`, { headers: { Authorization: token }, signal: AbortSignal.timeout(10000) })
          const j: any = await r.json().catch(() => ({}))
          if (r.status === 401) return err('Токен не подошёл — проверьте, что скопировали его целиком')
          if (!r.ok) return err(`MAX ответил: ${j?.message || r.status}`)
          for (const u of j.updates || []) {
            const chatId = u.message?.recipient?.chat_id ?? u.chat_id
            const who = u.message?.sender || u.user
            if (chatId && !found.some((x) => x.id === String(chatId))) found.push({ id: String(chatId), title: who?.name || [who?.first_name, who?.last_name].filter(Boolean).join(' ') || String(chatId) })
          }
        }
      } catch (e: any) {
        return err(`Сервер не смог связаться с ${b.channel === 'tg' ? 'Telegram' : 'MAX'}: ${e?.cause?.code || e?.message || e}. ${b.channel === 'tg' ? 'Если api.telegram.org недоступен с сервера, понадобится адрес прокси в поле «Свой адрес Bot API».' : ''}`)
      }
      if (!found.length) return err('Пока пусто: откройте бота в мессенджере, нажмите «Начать» или отправьте любое сообщение и повторите')
      return Response.json({ found })
    },
  },
  {
    // тестовое уведомление: значения из формы (можно до сохранения) или сохранённые
    path: '/notify/test',
    method: 'post',
    handler: async (req) => {
      if (!isAdmin(req.user)) return err('Только администратор', 403)
      const b = await body(req)
      const ch = await channels(req.payload, true)
      const text = '✅ Проверка: уведомления о заявках с getgeobit.ru работают'
      if (b.channel === 'tg') {
        const c = { ...ch.tg, on: true, token: b.token || ch.tg.token, chat: b.chat || ch.tg.chat, base: String(b.base || ch.tg.base).replace(/\/$/, '') }
        return Response.json({ result: await telegramSend(c, text) })
      }
      const c = { ...ch.max, on: true, token: b.token || ch.max.token, chat: b.chat || ch.max.chat }
      return Response.json({ result: await maxSend(c, text) })
    },
  },
  {
    // клиент прошёл квиз по ссылке из первого сообщения: расчёт дописывается в его заявку
    path: '/estimate',
    method: 'post',
    handler: async (req) => {
      const ip = clientIpFrom(req.headers)
      if (overLimit(`estimate:${ip}`, 10, 10 * 60_000)) return err('Слишком много отправок, попробуйте позже', 429)
      const b = await body(req)
      const id = checkLeadRef(String(b.ref || ''))
      if (!id) return err('Ссылка устарела — заполните контакты, и я свяжусь с вами', 400)
      const lead: any = await req.payload.findByID({ collection: 'leads', id, depth: 0, overrideAccess: true }).catch(() => null)
      if (!lead) return err('Заявка не найдена', 404)
      const g: any = await req.payload.findGlobal({ slug: 'estimator' as any, overrideAccess: true, depth: 0 }).catch(() => ({}))
      const cfg = mergeConfig(g)
      const choice: EChoice = {
        type: String(b.type || ''),
        pages: Number(b.pages) || 0,
        design: String(b.design || ''),
        speed: String(b.speed || ''),
        features: Array.isArray(b.features) ? b.features.map(String).slice(0, 60) : [],
      }
      const r = estimate(cfg, choice)
      const comment = String(b.comment || '').trim().slice(0, 2000)
      const calc = summary(cfg, choice, r)
      await req.payload.update({
        collection: 'leads',
        id,
        overrideAccess: true,
        data: { calc, ...(comment ? { message: [lead.message, `Комментарий к расчёту: ${comment}`].filter(Boolean).join('\n\n') } : {}) } as any,
        context: { skipAudit: true },
      })
      await notifyStaff(`🧮 Клиент по заявке №${id} прошёл расчёт: ≈ ${r.total.toLocaleString('ru-RU')} ₽, ${r.daysMin}–${r.daysMax} раб. дн.\n${SITE}/admin/collections/leads/${id}`, req.payload).catch(() => {})
      return Response.json({ ok: true })
    },
  },
]
