'use client'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Счётчик просмотров без cookie: визит — первая страница в этой вкладке, новый посетитель — первый заход за 30 дней */
export function HitTracker() {
  const path = usePathname()
  useEffect(() => {
    try {
      let visit = false
      let fresh = false
      try {
        visit = !sessionStorage.getItem('gb_v')
        sessionStorage.setItem('gb_v', '1')
        const last = Number(localStorage.getItem('gb_seen') || 0)
        fresh = visit && Date.now() - last > 30 * 86400_000
        if (visit) localStorage.setItem('gb_seen', String(Date.now()))
      } catch {}
      const u = new URLSearchParams(location.search).get('utm_source') || (new URLSearchParams(location.search).get('yclid') ? 'yandex-direct' : '')
      const body = JSON.stringify({ p: path, r: visit ? document.referrer : '', v: visit, n: fresh, u })
      if (!navigator.sendBeacon?.('/hit/', new Blob([body], { type: 'application/json' }))) fetch('/hit/', { method: 'POST', body, keepalive: true }).catch(() => {})
    } catch {}
  }, [path])
  return null
}
