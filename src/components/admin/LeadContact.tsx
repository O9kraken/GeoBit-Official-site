'use client'

import { useDocumentInfo, useField, useFormFields } from '@payloadcms/ui'
import { useState } from 'react'

/** Первое сообщение клиенту: текст по шаблону услуги, копирование и переход в мессенджер */
function FirstMessage({ intl, email, onSent }: { intl: string; email?: string; onSent: () => void }) {
  const { id } = useDocumentInfo()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [tpl, setTpl] = useState('')
  const [brief, setBrief] = useState('')
  const [msg, setMsg] = useState('')
  const load = async () => {
    setOpen(true)
    if (text) return
    const r = await fetch(`/api/leads/${id}/first-message`, { credentials: 'include' })
    const j = await r.json().catch(() => ({}))
    if (!r.ok) return setMsg(j?.error || `Ошибка ${r.status}`)
    setText(j.text)
    setTpl(j.template)
    setBrief(j.briefLink || '')
  }
  const copy = async (then?: string) => {
    await navigator.clipboard?.writeText(text).catch(() => {})
    setMsg(then ? 'Текст скопирован — вставьте его в чат (Ctrl+V)' : '✓ Скопировано')
    if (then) window.open(then, '_blank', 'noopener')
  }
  if (!id) return null
  if (!open)
    return (
      <button type="button" className="gb-btn gb-btn--accent" onClick={load}>
        ✍️ Первое сообщение клиенту
      </button>
    )
  return (
    <div className="gb-fm">
      <div className="gb-fm__head">
        <b>Первое сообщение</b>
        {tpl && <span className="gb-q__muted">шаблон «{tpl}» — тексты правятся в «Уведомления и первое сообщение»</span>}
        <button type="button" className="gb-fm__x" onClick={() => setOpen(false)} aria-label="Свернуть">×</button>
      </div>
      <textarea rows={12} value={text} onChange={(e) => setText(e.target.value)} placeholder="Загружаю…" />
      <div className="gb-lead-actions__row">
        {intl && <button type="button" className="gb-btn gb-btn--accent" onClick={() => copy(`https://t.me/+${intl}`)}>✈️ Скопировать и открыть Telegram</button>}
        <button type="button" className="gb-btn" onClick={() => copy('https://web.max.ru/')}>💬 Скопировать и открыть MAX</button>
        {email && <a className="gb-btn" href={`mailto:${email}?subject=${encodeURIComponent('Ваша заявка на getgeobit.ru')}&body=${encodeURIComponent(text)}`}>✉️ Письмом</a>}
        <button type="button" className="gb-btn" onClick={() => copy()}>⧉ Только скопировать</button>
        {brief && <button type="button" className="gb-btn" onClick={async () => { await navigator.clipboard?.writeText(brief).catch(() => {}); setMsg('Личная ссылка на бриф скопирована — ответы клиента привяжутся к этой заявке') }}>📋 Ссылка на бриф (ТЗ)</button>}
        <button type="button" className="gb-btn" onClick={() => { onSent(); setMsg('Статус «В работе» — нажмите «Сохранить»') }}>✓ Написал</button>
      </div>
      {msg && <p className="gb-q__muted">{msg}</p>}
      <p className="gb-q__muted">В MAX чат по номеру не открыть ссылкой: найдите клиента по телефону в поиске MAX и вставьте текст. В тексте — личная ссылка на расчёт: если клиент его пройдёт, расчёт допишется в эту заявку.</p>
    </div>
  )
}

/** Панель быстрых действий в карточке заявки */
export function LeadContact() {
  const phone = useFormFields(([f]) => f.phone?.value as string | undefined)
  const email = useFormFields(([f]) => f.email?.value as string | undefined)
  const method = useFormFields(([f]) => f.method?.value as string | undefined)
  const { value: status, setValue: setStatus } = useField<string>({ path: 'status' })
  const [copied, setCopied] = useState(false)
  const digits = (phone || '').replace(/\D/g, '').replace(/^8(?=\d{10}$)/, '7')
  const intl = digits.length === 10 ? '7' + digits : digits
  const methodLabel = { telegram: 'Telegram', max: 'MAX', call: 'звонок' }[method || ''] || 'не указан'

  return (
    <div className="gb-lead-actions">
      <div className="gb-lead-actions__hint">
        Клиент просил связаться: <b>{methodLabel}</b>
      </div>
      <div className="gb-lead-actions__row">
        {intl && (
          <>
            <a className="gb-btn" href={`tel:+${intl}`}>📞 Позвонить</a>
            <a className="gb-btn" href={`https://t.me/+${intl}`} target="_blank" rel="noopener">✈️ Telegram</a>
            <button
              type="button"
              className="gb-btn"
              onClick={() => {
                navigator.clipboard?.writeText('+' + intl)
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              }}
            >
              {copied ? '✓ Скопировано' : '⧉ Копировать номер'}
            </button>
          </>
        )}
        {email && (
          <a className="gb-btn" href={`mailto:${email}`}>✉️ Написать на почту</a>
        )}
      </div>
      <FirstMessage intl={intl} email={email} onSent={() => setStatus('progress')} />
      {status === 'new' && (
        <button type="button" className="gb-btn gb-btn--accent" onClick={() => setStatus('progress')}>
          Взять в работу (затем «Сохранить»)
        </button>
      )}
    </div>
  )
}
