'use client'
import { rememberCampaign, savedCampaign } from '@/lib/lead-source'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

/** Обезличенный счётчик. Запускается только после разрешения аналитики. */
export function HitTracker() {
  const path = usePathname()
  useEffect(() => {
    let sent = false

    function attachCampaign(event: FormDataEvent) {
      if (!(event.target instanceof HTMLFormElement) || !event.formData.has('phone')) return
      if (new URL(event.target.action || location.href, location.href).origin !== location.origin) return
      const source = savedCampaign()
      if (source) event.formData.set('campaign', source)
    }

    function record() {
      rememberCampaign()
      if (sent || document.documentElement.dataset.analyticsConsent !== 'granted') return
      sent = true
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
        const query = new URLSearchParams(location.search)
        const u = query.get('utm_source') || (query.get('yclid') ? 'yandex-direct' : '')
        const body = JSON.stringify({ p: path, r: visit ? document.referrer : '', v: visit, n: fresh, u })
        if (!navigator.sendBeacon?.('/hit/', new Blob([body], { type: 'application/json' }))) {
          fetch('/hit/', { method: 'POST', body, keepalive: true }).catch(() => {})
        }
      } catch {}
    }

    document.addEventListener('formdata', attachCampaign)
    document.addEventListener('cb:consent', record)
    record()
    return () => {
      document.removeEventListener('formdata', attachCampaign)
      document.removeEventListener('cb:consent', record)
    }
  }, [path])
  return null
}
