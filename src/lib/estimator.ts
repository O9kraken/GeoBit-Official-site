/* Квиз-калькулятор стоимости и сроков: значения по умолчанию и сам расчёт.
   Файл без серверных зависимостей — используется и на странице /raschet/, и на сервере. */

export const DEFAULT_SERVICE_DISCOUNT = 60

export const ESTIMATOR_PATH = '/raschet/'

export function estimateHref(type?: string, feature?: string, industry?: string) {
  const params = new URLSearchParams()
  if (type) params.set('type', type)
  if (feature) params.set('feature', feature)
  if (industry) params.set('industry', industry)
  return params.size ? `${ESTIMATOR_PATH}?${params}` : ESTIMATOR_PATH
}

export type EType = { key: string; name: string; hint?: string; price: number; days: number; pages: number; maxPages: number; pagePrice: number; pageDays: number }
export type EFeature = { key: string; name: string; hint?: string; group: 'func' | 'integr' | 'content' | 'promo'; price: number; days: number; perPage?: boolean; types?: string }
export type EDesign = { key: string; name: string; hint?: string; mult: number; days: number }
export type ESpeed = { key: string; name: string; hint?: string; priceMult: number; daysMult: number }
export type EConfig = { title?: string; intro?: string; note?: string; spread?: number; discountPercent?: number; types: EType[]; features: EFeature[]; designs: EDesign[]; speeds: ESpeed[] }

export const GROUPS: Record<EFeature['group'], string> = {
  func: 'Функции сайта',
  integr: 'Интеграции',
  content: 'Контент',
  promo: 'Продвижение и поддержка',
}

export const DEFAULT_ESTIMATOR: EConfig = {
  title: 'Рассчитайте стоимость сайта',
  intro: 'Отметьте, что нужно на сайте, — стоимость и сроки пересчитаются сразу. Это предварительная оценка: точную цену закрепим в договоре после короткого созвона.',
  note: 'Цена включает дизайн, адаптив под телефоны, форму заявок с уведомлениями в Telegram, базовую SEO-настройку, Метрику и подключение домена. Домен, хостинг и платные сервисы оплачиваются отдельно.',
  spread: 10,
  types: [
    { key: 'landing', name: 'Лендинг', hint: 'Одна продающая страница под услугу или рекламу', price: 29900, days: 7, pages: 1, maxPages: 1, pagePrice: 0, pageDays: 0 },
    { key: 'vizitka', name: 'Сайт-визитка', hint: 'До 5 страниц: главная, услуги, о компании, контакты', price: 50000, days: 14, pages: 5, maxPages: 12, pagePrice: 4000, pageDays: 1 },
    { key: 'corp', name: 'Корпоративный сайт', hint: 'Услуги отдельными страницами, кейсы, блог, панель управления', price: 79900, days: 30, pages: 10, maxPages: 40, pagePrice: 3500, pageDays: 1 },
    { key: 'shop', name: 'Интернет-магазин', hint: 'Каталог, корзина, оплата, доставка, заказы', price: 129900, days: 30, pages: 10, maxPages: 40, pagePrice: 3500, pageDays: 1 },
  ],
  designs: [
    { key: 'ready', name: 'На готовой основе', hint: 'Из моих наработок, адаптирую под ваш бренд — быстрее и дешевле', mult: 0.85, days: -3 },
    { key: 'custom', name: 'Индивидуальный дизайн', hint: 'Уникальный дизайн под ваш бизнес', mult: 1, days: 0 },
    { key: 'premium', name: 'Премиум', hint: 'Анимации, иллюстрации, 3D-графика, проработка каждого экрана', mult: 1.35, days: 7 },
  ],
  speeds: [
    { key: 'normal', name: 'Обычный срок', hint: 'Без доплаты', priceMult: 1, daysMult: 1 },
    { key: 'fast', name: 'Срочно', hint: 'Примерно на треть быстрее, +30 % к стоимости', priceMult: 1.3, daysMult: 0.7 },
  ],
  features: [
    { key: 'quiz', name: 'Квиз для сбора заявок', hint: 'Пошаговый опрос, который увеличивает число заявок', group: 'func', price: 9000, days: 2 },
    { key: 'calc', name: 'Калькулятор стоимости', hint: 'Клиент сам считает цену ваших услуг', group: 'func', price: 12000, days: 3 },
    { key: 'booking', name: 'Онлайн-запись или бронирование', hint: 'Выбор услуги, даты и времени', group: 'func', price: 15000, days: 4 },
    { key: 'catalog', name: 'Каталог товаров или услуг с фильтрами', group: 'func', price: 18000, days: 4, types: 'vizitka, corp' },
    { key: 'payment', name: 'Онлайн-оплата', hint: 'ЮKassa, Т-Банк, Robokassa', group: 'func', price: 12000, days: 2 },
    { key: 'blog', name: 'Блог или новости', group: 'func', price: 8000, days: 2, types: 'vizitka, corp' },
    { key: 'reviews', name: 'Отзывы с модерацией', group: 'func', price: 5000, days: 1 },
    { key: 'map', name: 'Карта с адресами филиалов', group: 'func', price: 4000, days: 1 },
    { key: 'lang', name: 'Английская версия сайта', hint: 'Без перевода текстов', group: 'func', price: 20000, days: 4 },
    { key: 'account', name: 'Личный кабинет клиента', group: 'func', price: 35000, days: 7, types: 'corp, shop' },
    { key: 'crm', name: 'Передача заявок в CRM', hint: 'amoCRM, Битрикс24', group: 'integr', price: 15000, days: 3 },
    { key: 'onec', name: 'Обмен с 1С или МоимСкладом', hint: 'Товары, цены, остатки', group: 'integr', price: 30000, days: 5, types: 'shop' },
    { key: 'delivery', name: 'Расчёт доставки', hint: 'СДЭК, Почта России, Boxberry', group: 'integr', price: 15000, days: 3, types: 'shop' },
    { key: 'texts', name: 'Тексты для сайта', hint: 'Пишу продающие тексты за вас — цена за страницу', group: 'content', price: 2500, days: 3, perPage: true },
    { key: 'photos', name: 'Подбор и обработка изображений', group: 'content', price: 5000, days: 1 },
    { key: 'fill', name: 'Наполнение каталога до 100 позиций', group: 'content', price: 9000, days: 3, types: 'vizitka, corp, shop' },
    { key: 'logo', name: 'Логотип', hint: '3 концепции на выбор', group: 'content', price: 15000, days: 5 },
    { key: 'seo', name: 'SEO-старт', hint: 'Семантика, структура и мета-теги под поиск', group: 'promo', price: 15000, days: 3 },
    { key: 'maps', name: 'Карточки в Яндекс Картах и 2ГИС', group: 'promo', price: 5000, days: 1 },
    { key: 'direct', name: 'Настройка Яндекс Директа', group: 'promo', price: 15000, days: 3 },
    { key: 'support', name: 'Поддержка 3 месяца после запуска', hint: 'Правки, обновления, резервные копии', group: 'promo', price: 15000, days: 0 },
  ],
}

/** Значения из админки поверх значений по умолчанию (пустые массивы — берём стандартные) */
export function mergeConfig(g: any): EConfig {
  const pick = <T,>(a: any, d: T[]) => (Array.isArray(a) && a.length ? (a as T[]) : d)
  return {
    title: g?.title || DEFAULT_ESTIMATOR.title,
    intro: g?.intro || DEFAULT_ESTIMATOR.intro,
    note: g?.note || DEFAULT_ESTIMATOR.note,
    spread: g?.spread ?? DEFAULT_ESTIMATOR.spread,
    discountPercent: normalizeDiscount(g?.discountPercent ?? DEFAULT_SERVICE_DISCOUNT),
    types: pick<EType>(g?.types, DEFAULT_ESTIMATOR.types),
    features: pick<EFeature>(g?.features, DEFAULT_ESTIMATOR.features),
    designs: pick<EDesign>(g?.designs, DEFAULT_ESTIMATOR.designs),
    speeds: pick<ESpeed>(g?.speeds, DEFAULT_ESTIMATOR.speeds),
  }
}

export const featureFor = (f: EFeature, type: string) => {
  const list = String(f.types || '')
    .split(/[,;\s]+/)
    .filter(Boolean)
  return !list.length || list.includes(type)
}

export type EChoice = { type: string; pages: number; design: string; speed: string; features: string[] }
export function initialEstimateChoice(cfg: EConfig, typeKey?: string, featureKey?: string): EChoice {
  const type = cfg.types.find((item) => item.key === typeKey) || cfg.types[0]
  const feature = type && cfg.features.find((item) => item.key === featureKey && featureFor(item, type.key))
  return {
    type: type?.key || '',
    pages: type?.pages || 1,
    design: cfg.designs.find((item) => Number(item.mult) === 1)?.key || cfg.designs[0]?.key || '',
    speed: cfg.speeds.find((item) => Number(item.priceMult) === 1 && Number(item.daysMult) === 1)?.key || cfg.speeds[0]?.key || '',
    features: feature ? [feature.key] : [],
  }
}

export type EResult = {
  type?: EType
  design?: EDesign
  speed?: ESpeed
  pages: number
  lines: { name: string; price: number }[]
  total: number
  originalTotal: number
  low: number
  high: number
  daysMin: number
  daysMax: number
}

const r100 = (n: number) => Math.round(n / 100) * 100
const N = (v: any, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d)

export function normalizeDiscount(value: unknown) {
  const number = typeof value === 'number' ? value : Number.NaN
  return Number.isFinite(number) ? Math.min(100, Math.max(0, number)) : 0
}

export function discountedPrice(price: number, percent = 0) {
  return percent ? Math.round(price * (100 - normalizeDiscount(percent)) / 100) : price
}

export function estimate(cfg: EConfig, c: EChoice): EResult {
  const type = cfg.types.find((t) => t.key === c.type) || cfg.types[0]
  const design = cfg.designs.find((d) => d.key === c.design) || cfg.designs.find((d) => N(d.mult, 1) === 1) || cfg.designs[0]
  const speed = cfg.speeds.find((s) => s.key === c.speed) || cfg.speeds[0]
  const pages = Math.max(N(type?.pages, 1), Math.min(N(type?.maxPages, 1) || 1, N(c.pages, N(type?.pages, 1))))
  const extra = Math.max(0, pages - N(type?.pages, 1))
  const mult = N(design?.mult, 1)
  const lines: EResult['lines'] = []
  const startingPrice = N(type?.price)
  const subtotal = startingPrice + extra * N(type?.pagePrice)
  const base = mult === 1 ? subtotal : r100(subtotal * mult)
  lines.push({ name: `${type?.name || 'Сайт'}${extra ? `, ${pages} стр.` : ''}${design ? ` — ${design.name.toLowerCase()}` : ''}`, price: base })
  let days = N(type?.days) + extra * N(type?.pageDays) + N(design?.days)
  let featDays = 0
  for (const f of cfg.features) {
    if (!c.features.includes(f.key) || !featureFor(f, type?.key || '')) continue
    const price = N(f.price) * (f.perPage ? pages : 1)
    lines.push({ name: f.perPage ? `${f.name} (${pages} стр.)` : f.name, price })
    featDays += N(f.days)
  }
  // часть доработок идёт параллельно с основной работой
  days += Math.round(featDays * 0.7)
  const sub = lines.reduce((s, l) => s + l.price, 0)
  const pm = N(speed?.priceMult, 1)
  if (pm !== 1) lines.push({ name: speed?.name || 'Срочность', price: r100(sub * (pm - 1)) })
  const originalTotal = lines.reduce((s, l) => s + l.price, 0)
  const sp = Math.max(0, Math.min(100, N(cfg.spread, 10))) / 100
  // The range respects the advertised minimum unless an explicit cheaper option is selected.
  const originalLow = Math.min(originalTotal, Math.max(Math.min(startingPrice, originalTotal), r100(originalTotal * (1 - sp))))
  const originalHigh = Math.max(originalTotal, r100(originalTotal * (1 + sp)))
  const total = discountedPrice(originalTotal, cfg.discountPercent)
  const low = discountedPrice(originalLow, cfg.discountPercent)
  const high = discountedPrice(originalHigh, cfg.discountPercent)
  let runningPrice = 0
  let runningDiscounted = 0
  const discountedLines = lines.map((line) => {
    runningPrice += line.price
    const next = discountedPrice(runningPrice, cfg.discountPercent)
    const price = next - runningDiscounted
    runningDiscounted = next
    return { ...line, price }
  })
  const daysMin = Math.max(3, Math.ceil(days * N(speed?.daysMult, 1)))
  return { type, design, speed, pages, lines: discountedLines, total, originalTotal, low, high, daysMin, daysMax: Math.ceil(daysMin * 1.25) }
}

export const rubles = (n: number) => `${Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ')} ₽`

export function workingDays(days: number, afterFrom = false) {
  const ones = days % 10
  const lastTwo = days % 100
  if (afterFrom) return `${days} ${ones === 1 && lastTwo !== 11 ? 'рабочего дня' : 'рабочих дней'}`
  if (lastTwo < 11 || lastTwo > 14) {
    if (ones === 1) return `${days} рабочий день`
    if (ones >= 2 && ones <= 4) return `${days} рабочих дня`
  }
  return `${days} рабочих дней`
}

/** Сводка для заявки. Без пустых строк: обработчик форм берёт её целиком до первой пустой строки */
export function summary(cfg: EConfig, c: EChoice, r: EResult) {
  return [
    `Расчёт стоимости (квиз на сайте)`,
    ...r.lines.map((l) => `• ${l.name} — ${rubles(l.price)}`),
    `Срочность: ${r.speed?.name || '—'}`,
    `Итого ≈ ${rubles(r.total)} (от ${rubles(r.low)} до ${rubles(r.high)}), срок ${r.daysMin}–${r.daysMax} раб. дней`,
  ].join('\n')
}
