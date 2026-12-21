// В пределах вкладки сохраняем последнюю размеченную кампанию, без полного URL.
const key = 'gb_campaign'
const fields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid', 'gclid']

function campaign(params: URLSearchParams) {
  const out = new URLSearchParams()
  for (const field of fields) {
    const value = params.get(field)?.replace(/[,=<>\x00-\x1f]/g, ' ').trim().slice(0, 150)
    if (value) out.set(field, value)
  }
  return out
}

export function rememberCampaign() {
  try {
    if (document.documentElement.dataset.analyticsConsent !== 'granted') {
      sessionStorage.removeItem(key)
      return
    }
    const current = campaign(new URLSearchParams(location.search))
    if (current.size) sessionStorage.setItem(key, current.toString())
  } catch { /* Хранилище может быть отключено. */ }
}

export function savedCampaign() {
  if (document.documentElement.dataset.analyticsConsent !== 'granted') return
  try { return sessionStorage.getItem(key) || undefined } catch { return }
}

export function leadSource(headers: Headers, saved: unknown) {
  let ref: URL | undefined
  try { ref = new URL(headers.get('referer') || '') } catch { /* Referer необязателен */ }
  const page = ref?.pathname
  if (!/(?:^|;\s*)gb_consent=v1-a1p[01](?:;|$)/.test(headers.get('cookie') || '')) return { page }
  const current = campaign(ref?.searchParams || new URLSearchParams())
  const params = current.size || typeof saved !== 'string' ? current : campaign(new URLSearchParams(saved.slice(0, 8192)))
  const utm = Array.from(params, ([name, value]) => name + '=' + value).join(', ') || undefined
  return { page, utm }
}
