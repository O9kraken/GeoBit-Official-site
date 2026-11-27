'use client'
import { useField, useFormFields, useRowLabel } from '@payloadcms/ui'
import { useState } from 'react'

type Found = { id: string; title: string }

function Channel({ ch }: { ch: 'tg' | 'max' }) {
  const p = ch === 'tg' ? 'tg' : 'max'
  const token = useFormFields(([f]) => f[`${p}Token`]?.value as string) || ''
  const base = useFormFields(([f]) => f.tgApiBase?.value as string) || ''
  const { value: chat, setValue: setChat } = useField<string>({ path: `${p}ChatId` })
  const [found, setFound] = useState<Found[] | null>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const call = async (path: string, extra: any = {}) => {
    setBusy(true)
    setMsg('')
    try {
      const r = await fetch(`/api/leads/notify/${path}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: ch, token: token.trim(), base: base.trim(), ...extra }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j?.error || `Ошибка ${r.status}`)
      return j
    } catch (e: any) {
      setMsg(e.message)
      return null
    } finally {
      setBusy(false)
    }
  }
  const name = ch === 'tg' ? 'Telegram' : 'MAX'
  return (
    <div className="gb-ns__ch">
      <h4>{name}</h4>
      {ch === 'tg' ? (
        <ol>
          <li>
            В Telegram откройте <a href="https://t.me/BotFather" target="_blank" rel="noopener">@BotFather</a> → <code>/newbot</code> → придумайте имя (например «GeoBit заявки») и адрес, заканчивающийся на <code>bot</code>.
          </li>
          <li>BotFather пришлёт токен — скопируйте его в поле «Токен бота» ниже (раздел Telegram).</li>
          <li>Откройте своего бота по ссылке от BotFather и нажмите «Запустить» (или напишите ему любое сообщение).</li>
          <li>Нажмите «Найти chat_id», выберите себя, затем «Отправить тест» и «Сохранить».</li>
        </ol>
      ) : (
        <ol>
          <li>
            Зайдите на <a href="https://business.max.ru" target="_blank" rel="noopener">business.max.ru</a>, выберите профиль «Самозанятый» и пройдите проверку через Госуслуги.
          </li>
          <li>Раздел «Чат-боты» → «Создать»: имя, описание, аватар → отправьте на модерацию (обычно до нескольких дней).</li>
          <li>После одобрения: бот → «Интеграция» → получите токен и вставьте его в поле «Токен бота MAX» ниже.</li>
          <li>Найдите бота в MAX, нажмите «Начать», затем здесь — «Найти chat_id», «Отправить тест» и «Сохранить».</li>
        </ol>
      )}
      <div className="gb-ns__row">
        <button type="button" className="gb-btn" disabled={busy || !token} onClick={async () => { const j = await call('find-chat'); if (j) setFound(j.found) }}>
          🔎 Найти chat_id
        </button>
        <button type="button" className="gb-btn gb-btn--accent" disabled={busy || !token || !chat} onClick={async () => { const j = await call('test', { chat }); if (j) setMsg(j.result === 'ok' ? `✓ Тест отправлен — проверьте ${name}. Не забудьте «Сохранить».` : `Не отправилось: ${j.result}`) }}>
          📨 Отправить тест
        </button>
        <span className="gb-q__muted">{!token ? 'Сначала вставьте токен' : chat ? `chat_id: ${chat}` : 'chat_id ещё не выбран'}</span>
      </div>
      {found && (
        <div className="gb-ns__found">
          {found.map((f) => (
            <button type="button" key={f.id} className={`gb-btn${chat === f.id ? ' is-on' : ''}`} onClick={() => { setChat(f.id); setMsg(`Выбран «${f.title}». Нажмите «Отправить тест».`) }}>
              {f.title} <small>{f.id}</small>
            </button>
          ))}
        </div>
      )}
      {msg && <p className={/^✓|Выбран/.test(msg) ? 'gb-ns__ok' : 'gb-write__err'}>{msg}</p>}
    </div>
  )
}

/** Подключение уведомлений: пошагово, с поиском chat_id и тестовой отправкой */
export function NotifySetup() {
  return (
    <div className="gb-ns">
      <Channel ch="tg" />
      <Channel ch="max" />
    </div>
  )
}

export function TemplateLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string; match?: string }>()
  return <span>{data?.title || `Шаблон ${(rowNumber ?? 0) + 1}`}{data?.match ? ` — «${data.match}»` : ' — по умолчанию'}</span>
}
