/* Бриф → ТЗ. Вопросы квиза и сборка технического задания из ответов.
   Файл без серверных зависимостей: используется и на странице /brif/, и на сервере. */

export type Opt = { v: string; l: string; d?: string }
export type Q =
  | { id: string; kind: 'text' | 'textarea' | 'url' | 'date'; label: string; hint?: string; ph?: string; req?: boolean; when?: (a: Answers) => boolean }
  | { id: string; kind: 'one' | 'many'; label: string; hint?: string; ph?: string; opts: Opt[]; other?: boolean; req?: boolean; when?: (a: Answers) => boolean }
export type Step = { id: string; title: string; lead: string; qs: Q[] }
export type Answers = Record<string, any>

const has = (a: Answers, id: string, v: string) => (Array.isArray(a[id]) ? a[id].includes(v) : a[id] === v)
const shopish = (a: Answers) => a.type === 'shop' || has(a, 'sections', 'catalog')

export const SITE_TYPES: Opt[] = [
  { v: 'landing', l: 'Лендинг', d: 'Одна страница под услугу или рекламу' },
  { v: 'vizitka', l: 'Сайт-визитка', d: 'До 5–7 страниц о компании и услугах' },
  { v: 'corp', l: 'Корпоративный сайт', d: 'Много услуг, кейсы, блог' },
  { v: 'shop', l: 'Интернет-магазин', d: 'Каталог, корзина, оплата' },
  { v: 'unsure', l: 'Не знаю, подскажите', d: 'Предложу вариант после брифа' },
]

export const SECTIONS: (Opt & { tz: string })[] = [
  { v: 'home', l: 'Главная', tz: 'первый экран с предложением и кнопкой заявки, преимущества, услуги, примеры работ, отзывы, призыв к действию' },
  { v: 'services', l: 'Услуги', tz: 'список услуг; для каждой услуги — отдельная страница с описанием, ценой «от», этапами работы и формой заявки' },
  { v: 'catalog', l: 'Каталог товаров', tz: 'категории, карточки товаров с фото, ценой, характеристиками, фильтры и поиск' },
  { v: 'prices', l: 'Цены', tz: 'прайс-лист или тарифы с пояснениями, что входит в стоимость' },
  { v: 'about', l: 'О компании', tz: 'история, команда, цифры, документы и сертификаты' },
  { v: 'portfolio', l: 'Портфолио / кейсы', tz: 'примеры работ с фото и описанием задачи и результата' },
  { v: 'reviews', l: 'Отзывы', tz: 'отзывы клиентов с именем и фото или скриншотами, ссылки на отзывы на картах' },
  { v: 'blog', l: 'Блог / новости', tz: 'статьи и новости с рубриками; используются для SEO-продвижения' },
  { v: 'faq', l: 'Вопросы и ответы', tz: 'частые вопросы клиентов с ответами, разметка FAQ для поисковых систем' },
  { v: 'promo', l: 'Акции', tz: 'актуальные предложения со сроками действия' },
  { v: 'jobs', l: 'Вакансии', tz: 'список вакансий с условиями и формой отклика' },
  { v: 'contacts', l: 'Контакты', tz: 'адрес, карта, телефоны, мессенджеры, режим работы, реквизиты, форма обратной связи' },
]

export const FEATURES: (Opt & { tz: string })[] = [
  { v: 'form', l: 'Форма заявки', tz: 'Формы заявки и обратного звонка с отправкой уведомлений в Telegram/MAX и на почту, согласием на обработку персональных данных и защитой от спама.' },
  { v: 'quiz', l: 'Квиз', tz: 'Квиз (пошаговый опрос) для сбора заявок с подсчётом результата и передачей ответов в заявку.' },
  { v: 'calc', l: 'Калькулятор стоимости', tz: 'Калькулятор стоимости услуг с формулами, которые Заказчик может менять в панели управления.' },
  { v: 'booking', l: 'Онлайн-запись', tz: 'Онлайн-запись: выбор услуги, специалиста, даты и времени, уведомления о записи Заказчику и клиенту.' },
  { v: 'payment', l: 'Онлайн-оплата', tz: 'Приём онлайн-оплаты через платёжный сервис, выбранный Заказчиком (договор с сервисом и онлайн-касса — со стороны Заказчика).' },
  { v: 'cart', l: 'Корзина и заказ', tz: 'Корзина, оформление заказа, уведомления о заказах, управление заказами и остатками в панели.' },
  { v: 'filters', l: 'Поиск и фильтры', tz: 'Поиск по сайту и фильтры по характеристикам в каталоге.' },
  { v: 'account', l: 'Личный кабинет', tz: 'Личный кабинет клиента: вход по телефону или почте, история заказов/заявок.' },
  { v: 'lang', l: 'Несколько языков', tz: 'Мультиязычность: переключатель языков, отдельные адреса страниц для каждого языка (переводы текстов готовит Заказчик, если не согласовано иное).' },
  { v: 'chat', l: 'Кнопки мессенджеров / чат', tz: 'Плавающие кнопки мессенджеров (Telegram, MAX) или онлайн-чат.' },
  { v: 'map', l: 'Карта с адресами', tz: 'Интерактивная карта с адресами и маршрутами.' },
  { v: 'crm', l: 'Интеграция с CRM', tz: 'Передача заявок в CRM Заказчика (amoCRM, Битрикс24 или другую по согласованию).' },
  { v: 'onec', l: '1С / МойСклад', tz: 'Обмен товарами, ценами и остатками с 1С или МоимСкладом.' },
  { v: 'delivery', l: 'Расчёт доставки', tz: 'Расчёт стоимости доставки службами доставки (СДЭК, Почта России и др.) на этапе заказа.' },
  { v: 'subscribe', l: 'Подписка / рассылка', tz: 'Форма подписки с отдельным согласием на получение рекламной рассылки (38-ФЗ).' },
]

export const MOODS: Opt[] = [
  { v: 'strict', l: 'Строгий, деловой' },
  { v: 'minimal', l: 'Минимализм, много воздуха' },
  { v: 'bright', l: 'Яркий, смелый' },
  { v: 'premium', l: 'Премиальный, дорогой' },
  { v: 'friendly', l: 'Тёплый, дружелюбный' },
  { v: 'tech', l: 'Технологичный, современный' },
]

export const STEPS: Step[] = [
  {
    id: 'company',
    title: 'О компании',
    lead: 'Пара слов о бизнесе — чтобы сайт говорил на языке ваших клиентов.',
    qs: [
      { id: 'company', kind: 'text', label: 'Название компании или бренда', req: true, ph: 'Например: «Автосервис Гараж»' },
      { id: 'field', kind: 'text', label: 'Сфера деятельности', req: true, ph: 'Ремонт авто, кофейня, юридические услуги…' },
      { id: 'region', kind: 'text', label: 'Город или регион работы', ph: 'Севастополь, весь Крым, вся Россия' },
      { id: 'current', kind: 'url', label: 'Текущий сайт, если есть', ph: 'https://…' },
      { id: 'usp', kind: 'textarea', label: 'Чем вы лучше конкурентов?', hint: 'Цены, скорость, опыт, гарантия, сервис — всё, за что вас выбирают' },
      { id: 'competitors', kind: 'textarea', label: 'Конкуренты (сайты или названия)', ph: 'Можно списком' },
    ],
  },
  {
    id: 'goals',
    title: 'Цели и клиенты',
    lead: 'Что сайт должен приносить и для кого он.',
    qs: [
      {
        id: 'goals',
        kind: 'many',
        label: 'Главные задачи сайта',
        req: true,
        opts: [
          { v: 'leads', l: 'Заявки и звонки' },
          { v: 'sales', l: 'Продажи онлайн' },
          { v: 'booking', l: 'Запись на услуги' },
          { v: 'trust', l: 'Доверие и имидж' },
          { v: 'info', l: 'Информация для клиентов' },
          { v: 'ads', l: 'Посадочная для рекламы' },
        ],
        other: true,
      },
      { id: 'audience', kind: 'textarea', label: 'Кто ваши клиенты?', hint: 'Частные лица или компании, возраст, что для них важно при выборе', ph: 'Например: владельцы авто 25–50 лет, ценят скорость и гарантию' },
      {
        id: 'traffic',
        kind: 'many',
        label: 'Откуда будут приходить посетители',
        opts: [
          { v: 'seo', l: 'Поиск Яндекс и Google' },
          { v: 'direct', l: 'Реклама Яндекс Директ' },
          { v: 'social', l: 'Соцсети и мессенджеры' },
          { v: 'maps', l: 'Яндекс Карты и 2ГИС' },
          { v: 'offline', l: 'Визитки, вывески, сарафан' },
        ],
      },
    ],
  },
  {
    id: 'structure',
    title: 'Тип сайта и разделы',
    lead: 'Отметьте, что должно быть на сайте. Если сомневаетесь — отметьте, обсудим.',
    qs: [
      { id: 'type', kind: 'one', label: 'Какой сайт нужен', req: true, opts: SITE_TYPES },
      { id: 'sections', kind: 'many', label: 'Разделы сайта', opts: SECTIONS, other: true, when: (a) => a.type !== 'landing' },
      { id: 'blocks', kind: 'textarea', label: 'Что обязательно должно быть на странице', hint: 'Для лендинга: какие блоки и в каком порядке, если есть видение', when: (a) => a.type === 'landing' },
      { id: 'count', kind: 'text', label: 'Сколько услуг или товаров примерно?', ph: '8 услуг / около 300 товаров' },
    ],
  },
  {
    id: 'features',
    title: 'Функции',
    lead: 'Что сайт должен уметь, кроме показа информации.',
    qs: [
      { id: 'features', kind: 'many', label: 'Нужные функции', opts: FEATURES, other: true },
      { id: 'crmName', kind: 'text', label: 'Какая у вас CRM или учётная система?', ph: 'amoCRM, Битрикс24, 1С, МойСклад…', when: (a) => has(a, 'features', 'crm') || has(a, 'features', 'onec') },
      { id: 'payments', kind: 'text', label: 'Через что принимаете оплату?', ph: 'ЮKassa, Т-Банк, Сбер…', when: (a) => has(a, 'features', 'payment') || shopish(a) },
    ],
  },
  {
    id: 'design',
    title: 'Дизайн',
    lead: 'Каким вы видите сайт. Ссылки на понравившиеся сайты очень помогают.',
    qs: [
      {
        id: 'brand',
        kind: 'one',
        label: 'Логотип и фирменный стиль',
        opts: [
          { v: 'full', l: 'Есть логотип и фирменный стиль' },
          { v: 'logo', l: 'Есть только логотип' },
          { v: 'none', l: 'Нет — нужно сделать' },
          { v: 'skip', l: 'Нет, и пока не нужен' },
        ],
      },
      { id: 'colors', kind: 'text', label: 'Фирменные или желаемые цвета', ph: 'Тёмно-синий и оранжевый / на ваше усмотрение' },
      { id: 'mood', kind: 'many', label: 'Настроение сайта', opts: MOODS },
      { id: 'refs', kind: 'textarea', label: 'Сайты, которые нравятся, и чем', ph: 'https://… — нравятся крупные фото и простота' },
      { id: 'dislike', kind: 'textarea', label: 'Чего точно не должно быть', ph: 'Мелкий текст, всплывающие окна, тёмный фон…' },
    ],
  },
  {
    id: 'content',
    title: 'Контент',
    lead: 'Кто готовит тексты и фото — от этого зависят сроки.',
    qs: [
      {
        id: 'texts',
        kind: 'one',
        label: 'Тексты',
        opts: [
          { v: 'have', l: 'Есть готовые' },
          { v: 'part', l: 'Частично, нужно доработать' },
          { v: 'need', l: 'Нужно написать с нуля' },
        ],
      },
      {
        id: 'photos',
        kind: 'one',
        label: 'Фотографии',
        opts: [
          { v: 'own', l: 'Свои фото работ, офиса, команды' },
          { v: 'stock', l: 'Подберите качественные стоковые' },
          { v: 'shoot', l: 'Нужна фотосъёмка' },
        ],
      },
      {
        id: 'editor',
        kind: 'one',
        label: 'Кто будет обновлять сайт после запуска',
        opts: [
          { v: 'self', l: 'Сами — нужна простая панель управления' },
          { v: 'studio', l: 'Исполнитель — на поддержке' },
          { v: 'rare', l: 'Почти не будем менять' },
        ],
      },
    ],
  },
  {
    id: 'tech',
    title: 'Сроки и бюджет',
    lead: 'Последний шаг — организационные вопросы.',
    qs: [
      {
        id: 'domain',
        kind: 'one',
        label: 'Домен и хостинг',
        opts: [
          { v: 'have', l: 'Есть домен и хостинг' },
          { v: 'domain', l: 'Есть только домен' },
          { v: 'none', l: 'Ничего нет — помогите подобрать' },
        ],
      },
      { id: 'domainName', kind: 'text', label: 'Адрес домена', ph: 'example.ru', when: (a) => a.domain === 'have' || a.domain === 'domain' },
      {
        id: 'deadline',
        kind: 'one',
        label: 'Когда нужен сайт',
        opts: [
          { v: 'asap', l: 'Как можно скорее' },
          { v: 'month', l: 'В течение месяца' },
          { v: 'two', l: 'За 1–2 месяца' },
          { v: 'free', l: 'Сроки не горят' },
        ],
      },
      { id: 'deadlineNote', kind: 'text', label: 'Есть точная дата или событие?', ph: 'Открытие филиала 1 марта, старт сезона…' },
      {
        id: 'budget',
        kind: 'one',
        label: 'Ориентир по бюджету',
        opts: [
          { v: 'b1', l: 'До 50 000 ₽' },
          { v: 'b2', l: '50–100 тыс. ₽' },
          { v: 'b3', l: '100–200 тыс. ₽' },
          { v: 'b4', l: 'Больше 200 тыс. ₽' },
          { v: 'b0', l: 'Пока не знаю' },
        ],
      },
      { id: 'extra', kind: 'textarea', label: 'Что ещё важно учесть?' },
    ],
  },
]

/* ----------------------------- ТЗ из ответов ----------------------------- */

export type TzSection = { title: string; items: { label?: string; text: string }[] }
export type Tz = { title: string; subtitle: string; date: string; sections: TzSection[]; open: string[] }

const label = (opts: Opt[], v: any) => opts.find((o) => o.v === v)?.l || ''
const labels = (opts: Opt[], vs: any) => (Array.isArray(vs) ? vs.map((v) => label(opts, v)).filter(Boolean) : [])
const t = (v: any) => String(v ?? '').trim()
const optsOf = (id: string): Opt[] => {
  for (const s of STEPS) for (const q of s.qs) if (q.id === id && 'opts' in q) return q.opts
  return []
}

export function buildTz(a: Answers, dateText: string): Tz {
  const open: string[] = []
  const need = (v: string, what: string) => {
    if (!v) open.push(what)
    return v || 'уточнить'
  }
  const type = a.type as string
  const typeLabel = label(SITE_TYPES, type)
  const other = (id: string) => t(a[`${id}Other`])

  const sec: TzSection[] = []
  sec.push({
    title: 'Общие сведения',
    items: [
      { label: 'Заказчик', text: need(t(a.company), 'название компании') },
      { label: 'Сфера деятельности', text: need(t(a.field), 'сферу деятельности') },
      { label: 'География', text: t(a.region) || 'уточнить' },
      { label: 'Текущий сайт', text: t(a.current) || 'нет' },
      { label: 'Вид работ', text: type === 'unsure' ? 'разработка сайта; тип сайта Исполнитель предлагает по итогам брифа' : `разработка сайта — ${typeLabel.toLowerCase() || 'тип уточнить'}` },
      ...(t(a.usp) ? [{ label: 'Преимущества компании', text: t(a.usp) }] : []),
      ...(t(a.competitors) ? [{ label: 'Конкуренты', text: t(a.competitors) }] : []),
    ],
  })

  const goals = [...labels(optsOf('goals'), a.goals), other('goals')].filter(Boolean)
  if (!goals.length) open.push('главные задачи сайта')
  const traffic = labels(optsOf('traffic'), a.traffic)
  sec.push({
    title: 'Цели сайта и аудитория',
    items: [
      { label: 'Задачи сайта', text: goals.map((g, i) => (i ? g.toLowerCase() : g)).join('; ') || 'уточнить' },
      { label: 'Целевое действие посетителя', text: has(a, 'goals', 'sales') ? 'оформление заказа' : has(a, 'goals', 'booking') ? 'онлайн-запись' : 'заявка или звонок' },
      { label: 'Целевая аудитория', text: t(a.audience) || 'уточнить на созвоне' },
      { label: 'Источники посетителей', text: traffic.join(', ') || 'уточнить' },
    ],
  })

  const sections = SECTIONS.filter((s) => has(a, 'sections', s.v))
  const structure: TzSection['items'] =
    type === 'landing'
      ? [
          { text: 'Одностраничный сайт (лендинг). Блоки: первый экран с оффером и кнопкой заявки, проблемы клиента, решение и преимущества, услуги/тарифы, примеры работ, отзывы, этапы работы, вопросы и ответы, форма заявки, контакты.' },
          ...(t(a.blocks) ? [{ label: 'Пожелания Заказчика', text: t(a.blocks) }] : []),
        ]
      : sections.length
        ? sections.map((s) => ({ label: s.l, text: s.tz }))
        : [{ text: 'Состав разделов уточнить с Заказчиком; Исполнитель предлагает структуру на основе анализа конкурентов.' }]
  if (other('sections')) structure.push({ label: 'Дополнительно', text: other('sections') })
  if (t(a.count)) structure.push({ label: 'Объём', text: t(a.count) })
  structure.push({ text: 'Служебные страницы: политика конфиденциальности, согласие на обработку персональных данных, страница 404.' })
  sec.push({ title: 'Структура сайта', items: structure })

  const feats = FEATURES.filter((f) => has(a, 'features', f.v) || (f.v === 'form' && type !== 'shop'))
  const fitems: TzSection['items'] = feats.map((f) => ({ text: f.tz }))
  if (other('features')) fitems.push({ label: 'Дополнительно', text: other('features') })
  if (t(a.crmName)) fitems.push({ label: 'Система Заказчика', text: t(a.crmName) })
  if (t(a.payments)) fitems.push({ label: 'Платёжный сервис', text: t(a.payments) })
  sec.push({ title: 'Функциональные требования', items: fitems })

  const brand = label(optsOf('brand'), a.brand)
  const mood = labels(MOODS, a.mood)
  sec.push({
    title: 'Требования к дизайну',
    items: [
      { label: 'Фирменный стиль', text: brand || 'уточнить' },
      ...(a.brand === 'none' ? [{ text: 'Дополнительная работа: разработка логотипа (по отдельному согласованию).' }] : []),
      { label: 'Цвета', text: t(a.colors) || 'по фирменному стилю или на усмотрение Исполнителя' },
      { label: 'Стиль', text: mood.map((m, i) => (i ? m.toLowerCase() : m)).join('; ') || 'на усмотрение Исполнителя по итогам анализа конкурентов' },
      ...(t(a.refs) ? [{ label: 'Референсы', text: t(a.refs) }] : []),
      ...(t(a.dislike) ? [{ label: 'Не использовать', text: t(a.dislike) }] : []),
      { text: 'Уникальный дизайн ключевых страниц для компьютера и смартфона; адаптивная вёрстка от 360 px; поддержка актуальных версий Chrome, Safari, Яндекс Браузера, Firefox.' },
    ],
  })

  sec.push({
    title: 'Контент',
    items: [
      { label: 'Тексты', text: a.texts === 'need' ? 'пишет Исполнитель на основе интервью с Заказчиком' : a.texts === 'part' ? 'предоставляет Заказчик, Исполнитель редактирует и дописывает' : a.texts === 'have' ? 'предоставляет Заказчик' : 'уточнить' },
      { label: 'Фотографии', text: a.photos === 'own' ? 'предоставляет Заказчик' : a.photos === 'stock' ? 'подбирает Исполнитель из фотобанков с подходящей лицензией' : a.photos === 'shoot' ? 'фотосъёмка (организуется отдельно)' : 'уточнить' },
      { label: 'Обновление после запуска', text: label(optsOf('editor'), a.editor) || 'уточнить' },
      { text: 'Материалы Заказчик передаёт в течение 5 рабочих дней после старта работ; задержка материалов сдвигает сроки.' },
    ],
  })

  sec.push({
    title: 'Технические требования',
    items: [
      { text: 'Удобная панель управления: тексты, цены, фото, услуги/товары, заявки — без участия программиста.' },
      { text: 'HTTPS, оптимизация скорости загрузки (Lighthouse для мобильных — от 80), сжатие изображений.' },
      { text: 'Базовая SEO-настройка: ЧПУ-адреса, мета-теги, микроразметка, sitemap.xml, robots.txt, подключение Яндекс Вебмастера и Google Search Console.' },
      { text: 'Яндекс Метрика с целями на заявки и звонки.' },
      { text: 'Соответствие 152-ФЗ: согласие на обработку персональных данных в формах, политика конфиденциальности, уведомление о cookie.' },
      { label: 'Домен и хостинг', text: a.domain === 'have' ? `есть у Заказчика${t(a.domainName) ? ` (${t(a.domainName)})` : ''}` : a.domain === 'domain' ? `домен есть${t(a.domainName) ? ` (${t(a.domainName)})` : ''}, хостинг подбирает Исполнитель, оплачивает Заказчик` : a.domain === 'none' ? 'подбирает Исполнитель, регистрируется на имя Заказчика и оплачивается им' : 'уточнить' },
    ],
  })

  const deadline = label(optsOf('deadline'), a.deadline)
  sec.push({
    title: 'Сроки, этапы и бюджет',
    items: [
      { label: 'Желаемый срок', text: [deadline, t(a.deadlineNote)].filter(Boolean).join('; ') || 'уточнить' },
      { label: 'Ориентир бюджета', text: label(optsOf('budget'), a.budget) || 'уточнить' },
      { text: 'Этапы: анализ и структура → прототип → дизайн → вёрстка и программирование → наполнение → тестирование → запуск. Каждый этап согласуется Заказчиком.' },
      { text: 'Окончательные стоимость, сроки и состав работ фиксируются в договоре и Приложении № 1 к нему.' },
      ...(t(a.extra) ? [{ label: 'Дополнительно', text: t(a.extra) }] : []),
    ],
  })

  if (!t(a.audience)) open.push('портрет клиента')
  if (!a.texts) open.push('кто готовит тексты')
  if (!a.domain) open.push('домен и хостинг')

  return {
    title: 'Техническое задание на разработку сайта',
    subtitle: [t(a.company), typeLabel && type !== 'unsure' ? typeLabel : ''].filter(Boolean).join(' — '),
    date: dateText,
    sections: sec,
    open: [...new Set(open)],
  }
}

/** ТЗ одним текстом: для заявки, письма и копирования в договор */
export function tzText(tz: Tz) {
  const out = [`${tz.title}${tz.subtitle ? `: ${tz.subtitle}` : ''}`, `Дата: ${tz.date}`, '']
  tz.sections.forEach((s, i) => {
    out.push(`${i + 1}. ${s.title}`)
    s.items.forEach((it, j) => out.push(`${i + 1}.${j + 1}. ${it.label ? `${it.label}: ` : ''}${it.text}`))
    out.push('')
  })
  if (tz.open.length) out.push(`Уточнить на созвоне: ${tz.open.join(', ')}.`)
  return out.join('\n').trim()
}

/** Состав работ для Приложения № 1 договора: разделы и функции из ТЗ */
export function tzScope(tz: Tz) {
  const pick = (title: string) => tz.sections.find((s) => s.title === title)?.items || []
  return [...pick('Структура сайта'), ...pick('Функциональные требования')].map((it) => (it.label ? `${it.label}: ${it.text}` : it.text)).join('\n')
}

export const requiredMissing = (step: Step, a: Answers) =>
  step.qs.filter((q) => q.req && (!q.when || q.when(a)) && (Array.isArray(a[q.id]) ? !a[q.id].length && !t(a[`${q.id}Other`]) : !t(a[q.id])))

/* ТЗ из текста (поле «Текст ТЗ» в брифе — его можно поправить в админке): разбор на разделы и пункты */
export type TzDoc = { title: string; meta: string[]; sections: { no: string; title: string; items: { no: string; text: string }[] }[]; tail: string[] }

export function parseTz(text: string): TzDoc {
  const lines = String(text || '').split('\n').map((l) => l.trim())
  const doc: TzDoc = { title: lines.shift() || 'Техническое задание', meta: [], sections: [], tail: [] }
  for (const l of lines) {
    if (!l) continue
    let m = l.match(/^(\d+)\.\s+(.+)$/)
    if (m && !/^\d+\.\d+/.test(l)) {
      doc.sections.push({ no: m[1], title: m[2], items: [] })
      continue
    }
    m = l.match(/^(\d+\.\d+)\.?\s+(.+)$/)
    const cur = doc.sections[doc.sections.length - 1]
    if (m && cur) cur.items.push({ no: m[1], text: m[2] })
    else if (!doc.sections.length) doc.meta.push(l)
    else if (/^(Уточнить|Примечание)/.test(l)) doc.tail.push(l)
    else if (cur) cur.items.push({ no: '', text: l })
  }
  return doc
}

