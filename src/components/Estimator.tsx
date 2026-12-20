'use client'
import PriceDisplay from '@/components/PriceDisplay'
import { useEffect, useMemo, useState, useRef } from 'react'
import { discountedPrice, estimate, featureFor, GROUPS, initialEstimateChoice, rubles, summary, workingDays, type EChoice, type EConfig, type EFeature } from '@/lib/estimator'

import { priceDiscount } from '@/lib/site-rates'

type Props = { cfg: EConfig; initialType?: string; initialFeature?: string; industryLabel?: string; refId?: string; phone?: string; telegramUrl?: string }
type GoalWindow = Window & { geobitGoal?: (name: string) => void }

const plural = (n: number, a: string, b: string, c: string) => {
  const x = Math.abs(n) % 100
  const y = x % 10
  return x > 10 && x < 20 ? c : y > 1 && y < 5 ? b : y === 1 ? a : c
}

/** Квиз-калькулятор: клиент отмечает, что нужно, цена и срок пересчитываются сразу, расчёт уходит заявкой */
export function Estimator({ cfg, initialType, initialFeature, industryLabel, refId, phone, telegramUrl }: Props) {
  const [c, setC] = useState(() => initialEstimateChoice(cfg, initialType, initialFeature))
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [resultVisible, setResultVisible] = useState(false)
  const resultPanel = useRef<HTMLElement>(null)

  useEffect(() => {
    const panel = resultPanel.current
    if (!panel) return
    const observer = new IntersectionObserver(([entry]) => setResultVisible(entry.isIntersecting))
    observer.observe(panel)
    return () => observer.disconnect()
  }, [])

  const r = useMemo(() => estimate(cfg, c), [cfg, c])
  const type = r.type
  const total = `≈ ${rubles(r.total)}`
  const totalDiscount = priceDiscount(rubles(r.originalTotal), rubles(r.total), cfg.discountPercent)
  const showPrice = (amount: number, prefix = '', suffix = '') => {
    const price = prefix + rubles(discountedPrice(amount, cfg.discountPercent)) + suffix
    return { price, discount: priceDiscount(rubles(amount), price, cfg.discountPercent) }
  }
  const feats = cfg.features.filter((f) => featureFor(f, c.type))
  const suggested = feats.find((item) => item.key === initialFeature && c.features.includes(item.key))
  const groups = (Object.keys(GROUPS) as EFeature['group'][]).map((g) => [g, feats.filter((f) => (f.group || 'func') === g)] as const).filter(([, l]) => l.length)

  const pickType = (key: string) => {
    const t = cfg.types.find((x) => x.key === key)
    setC((v) => ({ ...v, type: key, pages: t?.pages || 1, features: v.features.filter((f) => featureFor(cfg.features.find((x) => x.key === f)!, key)) }))
  }
  const toggle = (key: string) => setC((v) => ({ ...v, features: v.features.includes(key) ? v.features.filter((x) => x !== key) : [...v.features, key] }))

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    const fd = new FormData(e.currentTarget)
    try {
      if (refId) {
        const res = await fetch('/api/leads/estimate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ref: refId, ...c, comment: fd.get('comment') || '' }),
        })
        const j = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(j?.error || 'Не получилось отправить, попробуйте ещё раз')
      } else {
        const comment = String(fd.get('comment') || '').trim()
        fd.set('action', 'adelf_contact')
        fd.set('service', [`Расчёт: ${type?.name || 'сайт'}`, industryLabel].filter(Boolean).join(' — '))
        fd.set('message', [summary(cfg, c, r), comment].filter(Boolean).join('\n\n'))
        fd.set('page', '/raschet/')
        fd.delete('comment')
        const res = await fetch('/ajax/', { method: 'POST', body: fd })
        const j = await res.json().catch(() => ({}))
        if (!j?.success) throw new Error(j?.data?.message || 'Не получилось отправить, попробуйте ещё раз')
        if (j.data?.leadSaved) (window as GoalWindow).geobitGoal?.('lead_form')
      }
      setSent(true)
    } catch (e: any) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="es">
      <div className="es-main">
        <section className="es-step">
          <h2><span>1</span> Какой сайт нужен?</h2>
          {suggested && (
            <p className="es-hint" style={{ marginBottom: 16 }}>
              В расчёт добавлена опция «{suggested.name}» (+{rubles(discountedPrice(suggested.price, cfg.discountPercent))}{suggested.perPage ? ' за страницу' : ''}).{' '}
              <button type="button" className="btn btn-outline btn-sm" onClick={() => toggle(suggested.key)}>
                Убрать из расчёта
              </button>
            </p>
          )}
          <div className="es-cards">
            {cfg.types.map((t) => (
              <button type="button" key={t.key} className={`es-card${c.type === t.key ? ' is-on' : ''}`} onClick={() => pickType(t.key)} aria-pressed={c.type === t.key}>
                <b>{t.name}</b>
                {t.hint && <small>{t.hint}</small>}
                <em><PriceDisplay {...showPrice(t.price)} from /></em>
                <small>от {workingDays(t.days, true)}</small>
              </button>
            ))}
          </div>
        </section>

        {type && (type.maxPages || 1) > (type.pages || 1) && (
          <section className="es-step">
            <h2><span>2</span> Сколько страниц?</h2>
            <div className="es-pages">
              <input type="range" min={type.pages} max={type.maxPages} value={r.pages} onChange={(e) => setC((v) => ({ ...v, pages: Number(e.target.value) }))} aria-label="Количество страниц" />
              <b>{r.pages} {plural(r.pages, 'страница', 'страницы', 'страниц')}</b>
            </div>
            <p className="es-hint">
              В цену входит {type.pages} {plural(type.pages, 'страница', 'страницы', 'страниц')}, каждая следующая — <PriceDisplay {...showPrice(type.pagePrice)} compact />. Страница — это отдельный экран вроде «Услуги», «О компании», «Цены».
            </p>
          </section>
        )}

        <section className="es-step">
          <h2><span>{type && (type.maxPages || 1) > (type.pages || 1) ? 3 : 2}</span> Дизайн</h2>
          <div className="es-cards">
            {cfg.designs.map((d) => (
              <button type="button" key={d.key} className={`es-card${c.design === d.key ? ' is-on' : ''}`} onClick={() => setC((v) => ({ ...v, design: d.key }))} aria-pressed={c.design === d.key}>
                <b>{d.name}</b>
                {d.hint && <small>{d.hint}</small>}
              </button>
            ))}
          </div>
        </section>

        <section className="es-step">
          <h2><span>✓</span> Что ещё нужно на сайте?</h2>
          <p className="es-hint">Отметьте всё, что пригодится. Если сомневаетесь — отметьте, обсудим на созвоне.</p>
          {groups.map(([g, list]) => (
            <div key={g} className="es-group">
              <h3>{GROUPS[g]}</h3>
              <div className="es-feats">
                {list.map((f) => {
                  const on = c.features.includes(f.key)
                  return (
                    <label key={f.key} className={`es-feat${on ? ' is-on' : ''}`}>
                      <input type="checkbox" checked={on} onChange={() => toggle(f.key)} />
                      <span>
                        <b>{f.name}</b>
                        {f.hint && <small>{f.hint}</small>}
                      </span>
                      <em><PriceDisplay {...showPrice(f.price, '+', f.perPage ? '/стр.' : '')} compact /></em>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
        </section>

        <section className="es-step">
          <h2><span>⏱</span> Сроки</h2>
          <div className="es-cards">
            {cfg.speeds.map((s) => (
              <button type="button" key={s.key} className={`es-card${c.speed === s.key ? ' is-on' : ''}`} onClick={() => setC((v) => ({ ...v, speed: s.key }))} aria-pressed={c.speed === s.key}>
                <b>{s.name}</b>
                {s.hint && <small>{s.hint}</small>}
              </button>
            ))}
          </div>
        </section>
      </div>

      <aside ref={resultPanel} className="es-side" id="es-send" tabIndex={-1}>
        <div className="es-sum">
          <p className="es-sum__label">Предварительно</p>
          <p className="es-sum__total"><PriceDisplay price={total} discount={totalDiscount} /></p>
          <p className="es-sum__range">
            от {rubles(r.low)} до {rubles(r.high)}
          </p>
          <p className="es-sum__days">
            Срок: <b>{r.daysMin}–{workingDays(r.daysMax)}</b>
          </p>
          <ul className="es-sum__lines">
            {r.lines.map((l, i) => (
              <li key={i}>
                <span>{l.name}</span>
                <b>{rubles(l.price)}</b>
              </li>
            ))}
          </ul>
          {cfg.note && <p className="es-sum__note">{cfg.note}</p>}

          {sent ? (
            <div className="es-done">
              <b>Расчёт отправлен 👍</b>
              <p>Георгий посмотрит его и свяжется с вами в течение часа в рабочее время, чтобы уточнить детали и закрепить цену.</p>
              <p>
                Хотите ускорить старт? <a href={`/brif/?${new URLSearchParams({ type: c.type, ...(refId ? { ref: refId } : {}) })}`}>Заполните бриф для ТЗ</a> — 10 минут, и техническое задание будет готово.
              </p>
            </div>
          ) : (
            <form className="es-form" onSubmit={submit}>
              {!refId && (
                <>
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" className="es-hp" aria-hidden="true" />
                  <input name="name" required minLength={2} maxLength={100} placeholder="Ваше имя" autoComplete="name" />
                  <input name="phone" required type="tel" maxLength={40} placeholder="Телефон" autoComplete="tel" />
                  <div className="es-method" role="radiogroup" aria-label="Как связаться">
                    {[
                      ['telegram', 'Telegram'],
                      ['max', 'MAX'],
                      ['call', 'Звонок'],
                    ].map(([v, l], i) => (
                      <label key={v}>
                        <input type="radio" name="contact_method" value={v} defaultChecked={i === 0} />
                        <span>{l}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
              <textarea name="comment" rows={2} maxLength={2000} placeholder="Комментарий: сфера бизнеса, сайт-пример, пожелания (необязательно)" />
              {!refId && (
                <label className="es-consent">
                  <input type="checkbox" name="consent" value="1" required />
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
              )}
              {err && <p className="es-err">{err}</p>}
              <button type="submit" className="es-send" disabled={busy}>
                {busy ? 'Отправляю…' : refId ? 'Отправить расчёт Георгию' : 'Уточнить стоимость проекта'}
              </button>
              <p className="es-hint">
                {refId ? 'Расчёт добавится к вашей заявке — повторно оставлять контакты не нужно.' : 'Перезвоню или напишу в течение часа в рабочее время. Без спама и навязчивых звонков.'}
                {phone ? (
                  <>
                    {' '}
                    Или сразу: <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>
                    {telegramUrl ? (
                      <>
                        {' '}
                        ·{' '}
                        <a href={telegramUrl} target="_blank" rel="noopener">
                          Telegram
                        </a>
                      </>
                    ) : null}
                  </>
                ) : null}
              </p>
            </form>
          )}
        </div>
      </aside>

      <div className="es-bar" hidden={resultVisible}>
        <span>
          <PriceDisplay price={total} discount={totalDiscount} compact /> · {r.daysMin}–{r.daysMax} дн.
        </span>
        <a href="#es-send">К расчёту</a>
      </div>
    </div>
  )
}
