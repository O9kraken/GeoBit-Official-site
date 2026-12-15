import { DEFAULT_ESTIMATOR, discountedPrice, rubles, workingDays, type EConfig, type EType } from './estimator'

const websiteTypes: Partial<Record<string, string>> = {
  'landing-page': 'landing',
  'site-vizit': 'vizitka',
  'corp-site': 'corp',
  shops: 'shop',
}

function baseSiteRate(cfg: EConfig, slug: string) {
  const key = websiteTypes[slug]
  return key ? cfg.types.find((type) => type.key === key) : undefined
}

export function siteRate(cfg: EConfig, slug: string) {
  const rate = baseSiteRate(cfg, slug)
  return rate ? { ...rate, price: discountedPrice(rate.price, cfg.discountPercent) } : undefined
}

export type PriceDiscount = { original: string; percent: number }

export function priceDiscount(original?: string | null, current?: string | null, percent?: number): PriceDiscount | undefined {
  if (!percent || !original || !current) return
  const before = startingRubles(original)
  const after = startingRubles(current)
  if (before !== undefined && after !== undefined && after < before) return { original, percent }
}

export function withDiscountedPrice<T extends { price?: string | null }>(item: T, percent?: number) {
  const price = discountPriceField(item.price, percent)
  return { ...item, price, priceDiscount: priceDiscount(item.price, price, percent) }
}

export function withSiteRate<T extends { slug: string; price?: string | null; duration?: string | null }>(service: T, cfg: EConfig) {
  const rate = baseSiteRate(cfg, service.slug)
  if (!rate) return withDiscountedPrice(service, cfg.discountPercent)
  const original = rubles(rate.price)
  const price = rubles(discountedPrice(rate.price, cfg.discountPercent))
  return { ...service, price, duration: workingDays(rate.days, true), priceDiscount: priceDiscount(original, price, cfg.discountPercent) }
}

const groupedAmount = String.raw`(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)(?:[,.]\d+)?`
const rubleSuffix = String.raw`\s*(?:₽|руб(?:\.|лей|ля|ль)?(?![а-яё]))`
const money = new RegExp(String.raw`(${groupedAmount})(?:(\s*(?:[–-]|до)\s*)(${groupedAmount}))?(\s*тыс\.?)?${rubleSuffix}`, 'giu')
const priceField = new RegExp(String.raw`^\s*(?:от\s+)?(${groupedAmount})\s*$`, 'iu')
const parseAmount = (value: string) => Number(value.replace(/[ \u00a0\u202f]/g, '').replace(',', '.'))

/** Суммы в коммерческом тексте, с явной валютой. Храним исходный текст в CMS. */
export function discountMoneyText<T extends string | null | undefined>(text: T, percent?: number, priceForAmount?: (amount: number) => number): T {
  if (!text || (!percent && !priceForAmount)) return text
  return text.replace(money, (match, first: string, separator: string | undefined, last: string | undefined, thousands: string | undefined, offset: number) => {
    const clause = text.slice(0, offset).split(/[.!?;\n]/).at(-1) || ''
    if (/\b(?:20\d{2}) г(?:од)?[а-яё]*\s*$|домен|хостинг|рекламн[а-яё]* бюджет|бюджет на рекламу|расход[а-яё]* на сторонн/iu.test(clause)) return match
    const discount = (amount: string) => {
      const base = parseAmount(amount) * (thousands ? 1000 : 1)
      return rubles(discountedPrice(priceForAmount?.(base) ?? base, percent))
    }
    return last ? discount(first).replace(/ ₽$/, '') + separator + discount(last) : discount(first)
  }) as T
}

/** Сохраняет авторские тексты отраслей и подставляет текущие базовые тарифы. */
export function industryRateText<T extends string | null | undefined>(text: T, cfg: EConfig): T {
  return discountMoneyText(text, cfg.discountPercent, (amount) => {
    const key = DEFAULT_ESTIMATOR.types.find((type) => type.price === amount)?.key
    return cfg.types.find((type) => type.key === key)?.price ?? amount
  })
}

/** В отдельных полях цены допускаются также суммы без символа ₽. */
export function discountPriceField<T extends string | null | undefined>(price: T, percent?: number): T {
  if (!price || !percent) return price
  const plain = price.match(priceField)?.[1]
  if (plain) return price.replace(plain, rubles(discountedPrice(parseAmount(plain), percent))) as T
  return discountMoneyText(price, percent)
}

export function startingRubles(value?: string | null) {
  const match = value?.match(priceField) || (value ? [...value.matchAll(money)][0] : undefined)
  if (!match) return undefined
  const price = parseAmount(match[1]) * (match[4] ? 1000 : 1)
  return Number.isFinite(price) ? price : undefined
}

export function discountCommercialMeta<T extends { meta?: { title?: string | null; description?: string | null } | null }>(doc: T, percent?: number): T {
  if (!doc.meta || !percent) return doc
  const { title, description } = doc.meta
  return { ...doc, meta: { ...doc.meta, title: discountMoneyText(title, percent), description: discountMoneyText(description, percent) } }
}

export function syncServiceAnswer(text?: string | null, rate?: EType, percent?: number) {
  const answer = discountMoneyText(text, percent)
  if (!answer || !rate) return answer
  return answer
    .replace(/от\s+[\d\s]+₽/iu, 'от ' + rubles(rate.price))
    .replace(/от\s+\d+\s+(?:рабочи[йх]\s+)?(?:день|дня|дней)/iu, 'от ' + workingDays(rate.days, true))
}

const generalPrice = /^(?:сколько стоит создание сайта|сколько стоит сайт)(?: в Крыму)?\??$/i
const generalDuration = /^(?:сколько времени занимает разработка|какой срок разработки)\??$/i
const servicePrice = /^сколько стоит (?:разработка лендинга|сайт-визитка|разработка корпоративного сайта|разработка интернет-магазина)\??$/i
const serviceDuration = /^(?:за сколько дней вы сделаете лендинг|сколько времени занимает создание(?: магазина)?)\??$/i

/** Синхронизируем стандартные вопросы о базовых тарифах, оставляя авторский FAQ по остальным темам. */
export function syncRateFaq<T extends { q: string; a: string }>(faqs: T[], cfg: EConfig, rate?: EType,
  priceText = (text: string) => discountMoneyText(text, cfg.discountPercent)): T[] {
  const rates = Object.keys(websiteTypes).flatMap((slug) => {
    const item = siteRate(cfg, slug)
    return item ? [item] : []
  })
  const listing = (format: (item: EType) => string) =>
    rates.map((item, index) => (index === 0 ? item.name : item.name.toLowerCase()) + ' — от ' + format(item)).join(', ')

  return faqs.map((faq) => {
    const question = faq.q?.trim() || ''
    if (rates.length && (generalPrice.test(question) || (rate && servicePrice.test(question)))) {
      const first = rate ? rate.name + ' — от ' + rubles(rate.price) : listing((item) => rubles(item.price))
      return { ...faq, a: first + '. Итоговая стоимость зависит от состава работ. Точную цену фиксируем в договоре.' }
    }
    if (rates.length && (generalDuration.test(question) || (rate && serviceDuration.test(question)))) {
      const first = rate ? rate.name + ' — от ' + workingDays(rate.days, true) : listing((item) => workingDays(item.days, true))
      return { ...faq, a: first + '. Срок зависит от объёма проекта, функций и готовности материалов.' }
    }
    const answer = priceText(faq.a)
    return answer === faq.a ? faq : { ...faq, a: answer }
  })
}
