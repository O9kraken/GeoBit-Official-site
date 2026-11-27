'use client'
import { useDocumentInfo, useFormFields } from '@payloadcms/ui'
import { useState } from 'react'
import { parseTz } from '@/lib/brief'

/** Кнопки в карточке брифа: Word, страница ТЗ, состав работ для договора, пересборка */
export function BriefActions() {
  const { id, initialData } = useDocumentInfo() as any
  const text = useFormFields(([f]) => f.tzText?.value as string) || ''
  const [msg, setMsg] = useState('')
  if (!id) return null
  const token = initialData?.token
  const copyScope = async () => {
    const d = parseTz(text)
    const lines = d.sections
      .filter((s) => /Структура|Функциональ/i.test(s.title))
      .flatMap((s) => s.items.map((i) => i.text))
    await navigator.clipboard.writeText(lines.join('\n')).catch(() => {})
    setMsg(`Скопировано ${lines.length} пунктов — вставьте в договор: вкладка «Текст договора» → «Приложение № 1: состав работ»`)
  }
  const rebuild = async () => {
    if (!confirm('Пересобрать текст ТЗ из ответов клиента? Ручные правки текста заменятся.')) return
    const r = await fetch(`/api/briefs/${id}/rebuild`, { method: 'POST', credentials: 'include' })
    if (r.ok) window.location.reload()
    else setMsg(`Ошибка ${r.status}`)
  }
  return (
    <div className="gb-cact">
      <a className="gb-btn gb-btn--accent" href={`/api/briefs/${id}/docx/`} download>
        ⬇ ТЗ в Word
      </a>
      {token && (
        <a className="gb-btn" href={`/tz/${token}/`} target="_blank" rel="noopener">
          📄 Открыть ТЗ
        </a>
      )}
      <button type="button" className="gb-btn" onClick={copyScope}>
        ⧉ Состав работ для договора
      </button>
      <button type="button" className="gb-btn" onClick={rebuild}>
        ↻ Пересобрать из ответов
      </button>
      <span className="gb-q__muted">{msg || 'Поправили текст ТЗ — нажмите «Сохранить», затем скачивайте Word.'}</span>
    </div>
  )
}

export function BriefCell({ rowData }: { rowData?: any }) {
  if (!rowData?.id) return null
  return (
    <span className="gb-ccell" onClick={(e) => e.stopPropagation()}>
      <a href={`/api/briefs/${rowData.id}/docx/`} download>
        Word
      </a>
      {rowData.token && (
        <a href={`/tz/${rowData.token}/`} target="_blank" rel="noopener">
          ТЗ
        </a>
      )}
    </span>
  )
}

export function BriefsToolbar() {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? `${window.location.origin}/brif/` : '/brif/'
  return (
    <div className="gb-ctool">
      <button type="button" className="gb-btn gb-btn--accent" onClick={async () => { await navigator.clipboard.writeText(url).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 1800) }}>
        {copied ? '✓ Скопировано' : '🔗 Скопировать ссылку на бриф'}
      </button>
      <a className="gb-btn" href="/brif/" target="_blank" rel="noopener">
        Открыть бриф
      </a>
      <span className="gb-q__muted">Общая ссылка для новых клиентов. Для клиента из заявки берите личную ссылку в карточке заявки — тогда бриф привяжется к ней.</span>
    </div>
  )
}
