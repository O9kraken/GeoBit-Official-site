import { rubles, workingDays, type EConfig, type EType } from './estimator'

const websiteTypes: Partial<Record<string, string>> = {
  'landing-page': 'landing',
  'site-vizit': 'vizitka',
  'corp-site': 'corp',
  shops: 'shop',
}

export function siteRate(cfg: EConfig, slug: string) {
  const key = websiteTypes[slug]
  return key ? cfg.types.find((type) => type.key === key) : undefined
}

export function withSiteRate<T extends { slug: string; price?: string | null; duration?: string | null }>(service: T, cfg: EConfig): T {
  const rate = siteRate(cfg, service.slug)
  return rate ? { ...service, price: rubles(rate.price), duration: workingDays(rate.days, true) } : service
}

export function syncServiceAnswer(text?: string | null, rate?: EType) {
  if (!text || !rate) return text
  return text
    .replace(/от\s+[\d\s]+₽/iu, 'от ' + rubles(rate.price))
    .replace(/от\s+\d+\s+(?:рабочи[йх]\s+)?(?:день|дня|дней)/iu, 'от ' + workingDays(rate.days, true))
}

const generalPrice = /^(?:сколько стоит создание сайта|сколько стоит сайт)\??$/i
const generalDuration = /^(?:сколько времени занимает разработка|какой срок разработки)\??$/i
const servicePrice = /^сколько стоит (?:разработка лендинга|сайт-визитка|разработка корпоративного сайта|разработка интернет-магазина)\??$/i
const serviceDuration = /^(?:за сколько дней вы сделаете лендинг|сколько времени занимает создание(?: магазина)?)\??$/i

/** Синхронизируем стандартные вопросы о базовых тарифах, оставляя авторский FAQ по остальным темам. */
export function syncRateFaq<T extends { q: string; a: string }>(faqs: T[], cfg: EConfig, rate?: EType): T[] {
  const rates = Object.keys(websiteTypes).flatMap((slug) => {
    const item = siteRate(cfg, slug)
    return item ? [item] : []
  })
  if (!rates.length) return faqs
  const listing = (format: (item: EType) => string) =>
    rates.map((item, index) => (index === 0 ? item.name : item.name.toLowerCase()) + ' — от ' + format(item)).join(', ')

  return faqs.map((faq) => {
    const question = faq.q.trim()
    if (generalPrice.test(question) || (rate && servicePrice.test(question))) {
      const first = rate ? rate.name + ' — от ' + rubles(rate.price) : listing((item) => rubles(item.price))
      return { ...faq, a: first + '. Итоговая стоимость зависит от состава работ. Точную цену фиксируем в договоре.' }
    }
    if (generalDuration.test(question) || (rate && serviceDuration.test(question))) {
      const first = rate ? rate.name + ' — от ' + workingDays(rate.days, true) : listing((item) => workingDays(item.days, true))
      return { ...faq, a: first + '. Срок зависит от объёма проекта, функций и готовности материалов.' }
    }
    return faq
  })
}
