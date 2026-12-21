'use client'
import { useEffect, useRef, useState } from 'react'
import { savedCampaign } from '@/lib/lead-source'
import { STEPS, requiredMissing, type Answers, type Q } from '@/lib/brief'

const KEY = 'gb-brief-draft'
const store = {
  get: (): Answers | null => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || 'null')
    } catch {
      return null
    }
  },
  set: (a: Answers) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(a))
    } catch {}
  },
  clear: () => {
    try {
      localStorage.removeItem(KEY)
    } catch {}
  },
}

/** Бриф по шагам: из ответов на сервере собирается техническое задание */
export function Brief({ refId, initialType }: { refId?: string; initialType?: string }) {
  const [a, setA] = useState<Answers>(initialType ? { type: initialType } : {})
  const [step, setStep] = useState(0)
  const [contact, setContact] = useState({ name: '', phone: '', email: '', method: 'telegram', consent: false })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [done, setDone] = useState<string | null>(null)
  const [ts, setTs] = useState(0)
  const started = useRef(0)
  const [restored, setRestored] = useState(false)

  useEffect(() => {
    setTs(Math.floor(Date.now() / 1000))
    started.current = performance.now()
    const d = store.get()
    if (d && Object.keys(d).length > 1) {
      setA((x) => ({ ...d, ...x }))
      setRestored(true)
    }
  }, [])
  useEffect(() => {
    if (Object.keys(a).length) store.set(a)
  }, [a])

  const last = STEPS.length // шаг контактов / отправки
  const cur = STEPS[step]
  const missing = cur ? requiredMissing(cur, a) : []
  const set = (id: string, v: any) => setA((x) => ({ ...x, [id]: v }))
  const toggle = (id: string, v: string) => setA((x) => {
    const list: string[] = Array.isArray(x[id]) ? x[id] : []
    return { ...x, [id]: list.includes(v) ? list.filter((y) => y !== v) : [...list, v] }
  })
  const go = (n: number) => {
    setStep(n)
    setErr('')
    if (typeof window !== 'undefined') document.querySelector('.bf')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const submit = async () => {
    setBusy(true)
    setErr('')
    try {
      const r = await fetch('/api/briefs/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: a, ref: refId, campaign: refId ? undefined : savedCampaign(), contact: refId ? undefined : contact, ts, elapsed: Math.round((performance.now() - started.current) / 1000) }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j?.error || 'Не получилось отправить, попробуйте ещё раз')
      if (j.token) {
        const analytics = window as Window & { geobitGoal?: (name: string) => void }
        analytics.geobitGoal?.('brief_submit')
        if (!refId) analytics.geobitGoal?.('lead_form')
      }
      store.clear()
      setDone(j.token || '')
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  if (done !== null)
    return (
      <div className="bf bf-done">
        <h2>Готово, спасибо! 🎉</h2>
        <p>Из ваших ответов собрано техническое задание. Георгий изучит его и свяжется с вами в течение часа в рабочее время, чтобы обсудить детали, сроки и стоимость.</p>
        {done && (
          <a className="bf-next" href={`/tz/${done}/`}>
            Посмотреть ТЗ
          </a>
        )}
      </div>
    )

  const field = (q: Q) => {
    if (q.when && !q.when(a)) return null
    if (q.kind === 'one' || q.kind === 'many')
      return (
        <fieldset key={q.id} className="bf-q">
          <legend>
            {q.label}
            {q.req && <i> *</i>}
          </legend>
          {q.hint && <p className="bf-hint">{q.hint}</p>}
          <div className={`bf-opts${q.opts.some((o) => o.d) ? ' bf-opts--cards' : ''}`}>
            {q.opts.map((o) => {
              const on = q.kind === 'one' ? a[q.id] === o.v : Array.isArray(a[q.id]) && a[q.id].includes(o.v)
              return (
                <button type="button" key={o.v} className={`bf-opt${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => (q.kind === 'one' ? set(q.id, o.v) : toggle(q.id, o.v))}>
                  <b>{o.l}</b>
                  {o.d && <small>{o.d}</small>}
                </button>
              )
            })}
          </div>
          {q.other && <input className="bf-input" value={a[`${q.id}Other`] || ''} onChange={(e) => set(`${q.id}Other`, e.target.value)} placeholder="Другое — впишите своё" maxLength={500} />}
        </fieldset>
      )
    return (
      <label key={q.id} className="bf-q">
        <span className="bf-label">
          {q.label}
          {q.req && <i> *</i>}
        </span>
        {q.hint && <span className="bf-hint">{q.hint}</span>}
        {q.kind === 'textarea' ? (
          <textarea className="bf-input" rows={3} value={a[q.id] || ''} onChange={(e) => set(q.id, e.target.value)} placeholder={q.ph} maxLength={3000} />
        ) : (
          <input className="bf-input" type={q.kind === 'url' ? 'text' : q.kind} inputMode={q.kind === 'url' ? 'url' : undefined} value={a[q.id] || ''} onChange={(e) => set(q.id, e.target.value)} placeholder={q.ph} maxLength={300} />
        )}
      </label>
    )
  }

  const canSend = refId ? true : contact.name.trim().length >= 2 && contact.phone.replace(/\D/g, '').length >= 10 && contact.consent

  return (
    <div className="bf">
      <ol className="bf-steps">
        {[...STEPS.map((s) => s.title), refId ? 'Отправка' : 'Контакты'].map((t, i) => (
          <li key={t} className={i === step ? 'is-on' : i < step ? 'is-done' : ''}>
            <button type="button" onClick={() => i < step && go(i)} disabled={i > step}>
              <b>{i < step ? '✓' : i + 1}</b>
              <span>{t}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="bf-progress">
        <span style={{ width: `${Math.round((step / last) * 100)}%` }} />
      </div>

      {restored && step === 0 && <p className="bf-note">Мы сохранили ваши прошлые ответы в этом браузере — можно продолжить с того же места.</p>}

      {cur ? (
        <section className="bf-card">
          <h2>{cur.title}</h2>
          <p className="bf-lead">{cur.lead}</p>
          <div className="bf-qs">{cur.qs.map(field)}</div>
        </section>
      ) : (
        <section className="bf-card">
          <h2>{refId ? 'Всё готово' : 'Куда прислать ТЗ'}</h2>
          <p className="bf-lead">{refId ? 'Ответы добавятся к вашей заявке — контакты повторно вводить не нужно.' : 'Оставьте контакты — обсудим ТЗ, сроки и точную стоимость.'}</p>
          {!refId && (
            <div className="bf-qs">
              <input className="bf-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <label className="bf-q">
                <span className="bf-label">Имя <i>*</i></span>
                <input className="bf-input" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} autoComplete="name" maxLength={100} />
              </label>
              <label className="bf-q">
                <span className="bf-label">Телефон <i>*</i></span>
                <input className="bf-input" type="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} autoComplete="tel" maxLength={40} />
              </label>
              <label className="bf-q">
                <span className="bf-label">Почта (необязательно)</span>
                <input className="bf-input" type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} autoComplete="email" maxLength={150} />
              </label>
              <fieldset className="bf-q">
                <legend>Как удобнее связаться</legend>
                <div className="bf-opts">
                  {[
                    ['telegram', 'Telegram'],
                    ['max', 'MAX'],
                    ['call', 'Звонок'],
                  ].map(([v, l]) => (
                    <button type="button" key={v} className={`bf-opt${contact.method === v ? ' is-on' : ''}`} onClick={() => setContact({ ...contact, method: v })}>
                      <b>{l}</b>
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="bf-consent">
                <input type="checkbox" checked={contact.consent} onChange={(e) => setContact({ ...contact, consent: e.target.checked })} />
                <span>
                  Я даю{' '}
                  <a href="/soglasie-pd/" target="_blank" rel="noopener">
                    согласие на обработку персональных данных
                  </a>{' '}
                  в соответствии с{' '}
                  <a href="/privacy-policy/" target="_blank" rel="noopener">
                    политикой конфиденциальности
                  </a>
                </span>
              </label>
            </div>
          )}
        </section>
      )}

      {err && <p className="bf-err">{err}</p>}
      <div className="bf-nav">
        {step > 0 ? (
          <button type="button" className="bf-back" onClick={() => go(step - 1)}>
            ← Назад
          </button>
        ) : (
          <span />
        )}
        {missing.length > 0 && <span className="bf-need">Заполните: {missing.map((q) => q.label.toLowerCase()).join(', ')}</span>}
        {step < last ? (
          <button type="button" className="bf-next" disabled={missing.length > 0} onClick={() => go(step + 1)}>
            {step === last - 1 ? 'Почти готово →' : 'Дальше →'}
          </button>
        ) : (
          <button type="button" className="bf-next" disabled={busy || !canSend} onClick={submit}>
            {busy ? 'Отправляю…' : 'Сформировать ТЗ'}
          </button>
        )}
      </div>
    </div>
  )
}
