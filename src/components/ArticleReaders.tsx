'use client'
import { useEffect, useState } from 'react'

export default function ArticleReaders({ id, initial }: { id: number; initial: number }) {
  const [count, setCount] = useState(initial)
  useEffect(() => {
    let done = false
    const key = 'gb_read_' + id
    const controller = new AbortController()
    const allowed = () => !controller.signal.aborted && document.visibilityState === 'visible'
      && document.documentElement.dataset.analyticsConsent === 'granted'
    function token() {
      if (!allowed()) return
      let value = localStorage.getItem(key)
      if (!value) {
        value = crypto.randomUUID()
        localStorage.setItem(key, value)
      }
      return value
    }
    async function track() {
      if (document.documentElement.dataset.analyticsConsent !== 'granted') {
        done = false
        return
      }
      if (done || !allowed()) return
      done = true
      try {
        const value = navigator.locks ? await navigator.locks.request(key, token) : token()
        if (!value || !allowed()) { done = false; return }
        const r = await fetch('/article-view/', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id, token: value }), signal: controller.signal,
        })
        if (r.status !== 200) return
        const data = await r.json()
        if (Number.isInteger(data.count) && allowed()) setCount(data.count)
      } catch { /* При запрете хранилища не учитываем повторные загрузки как новых людей. */ }
    }
    document.addEventListener('cb:consent', track)
    document.addEventListener('visibilitychange', track)
    void track()
    return () => {
      controller.abort()
      document.removeEventListener('cb:consent', track)
      document.removeEventListener('visibilitychange', track)
    }
  }, [id])
  return <span className="article-readers" title="Уникальные просмотры" aria-label={'Уникальные просмотры — ' + count}><i className="fas fa-eye" aria-hidden="true" /> {count.toLocaleString('ru-RU')}</span>
}
