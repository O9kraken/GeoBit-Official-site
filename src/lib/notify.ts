/**
 * Уведомления о новой заявке.
 *
 * Персональные данные (имя, телефон, email, текст) уходят ТОЛЬКО письмом на почту
 * в российском почтовом сервисе (SMTP_* в .env). В Telegram и MAX — только номер заявки,
 * услуга и ссылка в админку: так переписка в мессенджерах не становится
 * «передачей ПДн третьим лицам», а Telegram из РФ может быть недоступен.
 */
import type { Payload } from 'payload'
import { emailLayout, esc, SITE } from './email-layout'
import { overLimit } from './rate-limit'


type Lead = { id: number | string; name?: string; phone?: string; email?: string; method?: string; service?: string; budget?: string; message?: string; page?: string }
type Result = Record<string, 'ok' | 'skip' | string>

async function withTimeout(p: Promise<Response>, ms = 8000) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    return await p
  } finally {
    clearTimeout(t)
  }
}

/* ---------- каналы: настройки из админки («Заявки → Уведомления и первое сообщение»), .env — запасной вариант ---------- */

export type Channels = {
  tg: { token?: string; chat?: string; base: string; on: boolean }
  max: { token?: string; chat?: string; base: string; on: boolean }
  lead: any
}
let cache: { at: number; v: Channels } | null = null

export async function channels(payload: Payload, fresh = false): Promise<Channels> {
  if (!fresh && cache && Date.now() - cache.at < 60_000) return cache.v
  const g: any = await payload.findGlobal({ slug: 'lead-settings' as any, overrideAccess: true, depth: 0 }).catch(() => ({}))
  const v: Channels = {
    tg: {
      token: g?.tgToken || process.env.TG_BOT_TOKEN,
      chat: g?.tgChatId || process.env.TG_CHAT_ID,
      // если api.telegram.org недоступен с сервера, можно указать свой Bot API-сервер/прокси
      base: (g?.tgApiBase || process.env.TG_API_BASE || 'https://api.telegram.org').replace(/\/$/, ''),
      on: g?.tgEnabled !== false,
    },
    max: {
      token: g?.maxToken || process.env.MAX_BOT_TOKEN,
      chat: g?.maxChatId || process.env.MAX_CHAT_ID,
      base: (process.env.MAX_API_BASE || 'https://platform-api.max.ru').replace(/\/$/, ''),
      on: g?.maxEnabled !== false,
    },
    lead: g || {},
  }
  cache = { at: Date.now(), v }
  return v
}
export const resetChannels = () => {
  cache = null
}

export async function telegramSend(c: Channels['tg'], text: string): Promise<string> {
  if (!c.on || !c.token || !c.chat) return 'skip'
  try {
    const r = await withTimeout(
      fetch(`${c.base}/bot${c.token}/sendMessage`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: c.chat, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      }),
    )
    if (r.ok) return 'ok'
    const j: any = await r.json().catch(() => ({}))
    return `http ${r.status}${j?.description ? `: ${j.description}` : ''}`
  } catch (e: any) {
    return `error: ${e?.cause?.code || e?.message || e}`
  }
}

export async function maxSend(c: Channels['max'], text: string): Promise<string> {
  if (!c.on || !c.token || !c.chat) return 'skip'
  // chat_id — чат или диалог с ботом; «u123» — личные сообщения пользователю по user_id
  const target = /^u\d+$/.test(c.chat) ? `user_id=${c.chat.slice(1)}` : `chat_id=${encodeURIComponent(c.chat)}`
  try {
    const r = await withTimeout(
      fetch(`${c.base}/messages?${target}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', Authorization: c.token },
        body: JSON.stringify({ text }),
      }),
    )
    if (r.ok) return 'ok'
    const j: any = await r.json().catch(() => ({}))
    return `http ${r.status}${j?.message ? `: ${j.message}` : ''}`
  } catch (e: any) {
    return `error: ${e?.cause?.code || e?.message || e}`
  }
}

async function email(payload: Payload, to: string | undefined, lead: Lead): Promise<string> {
  if (!to || !process.env.SMTP_HOST) return 'skip'
  const method = { telegram: 'Telegram', max: 'MAX', call: 'Звонок' }[lead.method || ''] || lead.method
  const { html, text } = emailLayout({
    preheader: [lead.name, lead.phone, lead.service].filter(Boolean).join(' · ') || 'Новая заявка с сайта',
    title: `Заявка №${lead.id}`,
    paragraphs: [`Новая заявка с сайта${lead.service ? ` — ${lead.service}` : ''}.`],
    rows: [
      ['Имя', lead.name],
      ['Телефон', lead.phone],
      ['Email', lead.email],
      ['Как связаться', method],
      ['Услуга', lead.service],
      ['Бюджет', lead.budget],
      ['Сообщение', lead.message],
      ['Страница', lead.page],
    ],
    button: { href: `${SITE}/admin/collections/leads/${lead.id}`, text: 'Открыть в админке' },
    footer: 'Уведомление сайта getgeobit.ru о новой заявке.',
  })
  try {
    await payload.sendEmail({
      to,
      subject: `Заявка №${lead.id}${lead.service ? ' — ' + lead.service : ''}${lead.name ? ' — ' + lead.name : ''}`,
      html,
      text,
      ...(lead.email ? { replyTo: lead.email } : {}),
    })
    return 'ok'
  } catch (e: any) {
    return `error: ${e?.message || e}`
  }
}

type Contacts = { phone?: string; email?: string; telegramUrl?: string; maxUrl?: string }

/**
 * Подтверждение клиенту «заявка получена». Включается в .env: LEAD_CONFIRM=on.
 * Уходит только если клиент сам указал email. Без его данных в теле — только номер и что дальше.
 */
async function confirmClient(payload: Payload, lead: Lead, c: Contacts, g: any = {}): Promise<string> {
  // включается в админке («Сразу отправлять первое сообщение на почту») или старым флагом LEAD_CONFIRM=on
  if (!(g?.autoEmail || process.env.LEAD_CONFIRM === 'on') || !process.env.SMTP_HOST) return 'skip'
  const to = String(lead.email || '').trim()
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(to)) return 'skip'
  // Письмо уходит на адрес, который ввёл посетитель, — защищаемся от рассылки спама через форму:
  // не больше 30 писем в час на весь сайт и 2 в сутки на один адрес
  if (overLimit('confirm:all', 30, 3600_000) || overLimit(`confirm:${to.toLowerCase()}`, 2, 24 * 3600_000)) return 'skip: limit'
  const { firstMessageFor } = await import('./lead-endpoints')
  const fm = await firstMessageFor(payload, lead).catch(() => null)
  const contacts = [
    c.phone && `Телефон: [${c.phone}](tel:${c.phone.replace(/[^\d+]/g, '')})`,
    c.telegramUrl && `Telegram: [написать](${c.telegramUrl})`,
    c.maxUrl && `MAX: [написать](${c.maxUrl})`,
  ].filter(Boolean) as string[]
  // ссылки в тексте шаблона делаем кликабельными: [адрес](адрес)
  const linkify = (s: string) => s.replace(/(https?:\/\/[^\s)]+)/g, (u) => `[${u.replace(/\?.*$/, '').replace(/^https?:\/\//, '')}](${u})`)
  const paras = fm ? fm.text.split(/\n{2,}/).map((x) => linkify(x.trim())).filter(Boolean) : [`Мы получили вашу заявку №${lead.id}. Свяжемся в течение часа в рабочее время.`]
  const { greeting } = await import('./first-message')
  const hi = greeting(lead.name)
  if (paras[0]?.startsWith(hi)) paras[0] = paras[0].slice(hi.length).replace(/^[!,.\s]+/, '')
  const { html, text } = emailLayout({
    preheader: `Заявка №${lead.id} получена — ответ внутри`,
    title: `${hi}!`,
    paragraphs: paras,
    ...(fm ? { button: { href: fm.link, text: 'Рассчитать стоимость' } } : {}),
    after: [...(contacts.length ? ['Удобнее в мессенджере? Напишите:', ...contacts] : [])],
    footer: `Вы получили это письмо, потому что оставили заявку №${lead.id} на сайте getgeobit.ru. Если это были не вы — просто проигнорируйте его.`,
  })
  try {
    await payload.sendEmail({ to, subject: `Заявка №${lead.id} получена — GeoBit`, html, text })
    return 'ok'
  } catch (e: any) {
    return `error: ${e?.message || e}`
  }
}

/** Короткая сводка для мессенджеров: без имени, телефона и текста клиента — только номер, услуга, способ связи и сумма расчёта */
function shortText(lead: Lead & { calc?: string }) {
  const method = { telegram: 'Telegram', max: 'MAX', call: 'звонок' }[lead.method || '']
  const total = String(lead.calc || '').match(/Итого[^\n]*/)?.[0]
  return [
    `🔔 Новая заявка №${lead.id}${lead.service ? ` — ${lead.service}` : ''}`,
    method && `Просит связаться: ${method}`,
    total,
    `${SITE}/admin/collections/leads/${lead.id}`,
  ]
    .filter(Boolean)
    .join('\n')
}

export async function notifyLead(payload: Payload, lead: Lead & { calc?: string }, leadEmail?: string, contacts: Contacts = {}): Promise<Result> {
  const ch = await channels(payload)
  const short = shortText(lead)
  const [e, t, m, cl] = await Promise.all([email(payload, leadEmail, lead), telegramSend(ch.tg, esc(short)), maxSend(ch.max, short), confirmClient(payload, lead, contacts, ch.lead)])
  return { email: e, telegram: t, max: m, client: cl }
}

/** Служебное сообщение команде в Telegram и MAX — без персональных данных */
export async function notifyStaff(text: string, payload?: Payload): Promise<Result> {
  const ch: Channels = payload
    ? await channels(payload)
    : {
        tg: { token: process.env.TG_BOT_TOKEN, chat: process.env.TG_CHAT_ID, base: (process.env.TG_API_BASE || 'https://api.telegram.org').replace(/\/$/, ''), on: true },
        max: { token: process.env.MAX_BOT_TOKEN, chat: process.env.MAX_CHAT_ID, base: (process.env.MAX_API_BASE || 'https://platform-api.max.ru').replace(/\/$/, ''), on: true },
        lead: {},
      }
  const [t, m] = await Promise.all([telegramSend(ch.tg, esc(text)), maxSend(ch.max, text)])
  return { telegram: t, max: m }
}
