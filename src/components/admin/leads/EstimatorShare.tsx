'use client'
import { useFormFields } from '@payloadcms/ui'
import { useState } from 'react'
import { DEFAULT_ESTIMATOR } from '@/lib/estimator'

/** Ссылка на квиз для клиента: можно сразу выбрать тип сайта */
export function EstimatorShare() {
  const saved = useFormFields(([f]) => {
    const out: { key: string; name: string }[] = []
    for (let i = 0; i < 20; i++) {
      const k = f[`types.${i}.key`]?.value as string
      if (!k) break
      out.push({ key: k, name: (f[`types.${i}.name`]?.value as string) || k })
    }
    return out
  })
  const names = saved.length ? saved : DEFAULT_ESTIMATOR.types.map((t) => ({ key: t.key, name: t.name }))
  const [type, setType] = useState('')
  const [copied, setCopied] = useState(false)
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const url = `${origin}/raschet/${type ? `?type=${type}` : ''}`
  return (
    <div className="gb-cact">
      <b>Ссылка для клиента:</b>
      <select className="gb-ns__sel" value={type} onChange={(e) => setType(e.target.value)}>
        <option value="">клиент выберет тип сам</option>
        {names.map((t) => (
          <option key={t.key} value={t.key}>
            сразу «{t.name}»
          </option>
        ))}
      </select>
      <button type="button" className="gb-btn gb-btn--accent" onClick={async () => { await navigator.clipboard.writeText(url).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1800) }}>
        {copied ? '✓ Скопировано' : '🔗 Скопировать ссылку'}
      </button>
      <a className="gb-btn" href={url} target="_blank" rel="noopener">
        Открыть квиз
      </a>
      <span className="gb-q__muted">Отправьте ссылку клиенту после звонка — он отметит нужные функции, увидит цену и сроки, а расчёт придёт вам заявкой. Цены ниже — после правки нажмите «Сохранить».</span>
    </div>
  )
}
