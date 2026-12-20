import { rubles, workingDays, type EType } from './estimator'

export const homeCopy = {
  heroStats: [
    { value: 10, suffix: '+', label: 'Сайтов запущено' },
    { value: 5, suffix: '', label: 'Лет в разработке' },
    { value: 7, suffix: '', label: 'Раб. дней на лендинг' },
  ],
  heroBadges: [
    { icon: 'fas fa-pen-ruler', text: 'Дизайн с нуля' },
    { icon: 'fas fa-file-signature', text: 'Цена в договоре' },
    { icon: 'fas fa-map-marker-alt', text: 'Севастополь' },
  ],
  heroBadge: 'Севастополь, Крым и вся Россия',
  heroCta1Text: 'Рассчитать стоимость',
  heroCta2Text: 'Написать в Telegram',
  servicesTag: 'Услуги',
  aboutTag: 'О студии',
  aboutYears: '5+',
  aboutProjects: '10+',
  processTag: 'Как я работаю',
  processTitle: 'Как проходит <span class="gradient-text">работа</span>',
  processDesc: 'Пять понятных шагов: на каждом вы видите результат и решаете, идём ли дальше',
  faqTag: 'Вопросы и ответы',
  faqTitle: 'Частые <span class="gradient-text">вопросы</span>',
  ctaTag: 'Начнём?',
  ctaTitle: 'Обсудим <span class="gradient-text">ваш сайт</span>?',
  ctaDesc: 'Расскажите о задаче — отвечу в течение дня, предложу решение и назову цену. Консультация бесплатная и ни к чему не обязывает.',
  ctaButton: 'Оставить заявку',
  aboutTitle: 'Сайты, которые <span class="gradient-text">приводят клиентов</span>',
  aboutText1: 'GeoBit — небольшая студия из Севастополя. Я делаю сайты для малого и среднего бизнеса: лендинги, сайты-визитки, корпоративные сайты и интернет-магазины. Каждый рисую с нуля под задачу, а не собираю из шаблона, — поэтому он выглядит как ваш бренд, а не как соседний сайт в выдаче.',
  aboutText2: 'Для меня сайт — не картинка, а рабочий инструмент: он должен быстро открываться, находиться в Яндексе и превращать посетителей в заявки. Поэтому адаптив под телефоны, базовое SEO и аналитика входят в каждый проект. Если нужно, сделаю логотип и фирменный стиль и займусь продвижением.',
  aboutFeatures: [
    { icon: 'fa-bolt', title: 'Точно в срок', text: 'Сроки прописываю в договоре и держу их' },
    { icon: 'fa-gem', title: 'Быстрые сайты', text: 'Страницы открываются за секунды даже с телефона' },
    { icon: 'fa-headset', title: 'На связи', text: 'Первый месяц после запуска правлю бесплатно' },
    { icon: 'fa-chart-line', title: 'Видно в поиске', text: 'Структура и SEO под Яндекс с первого дня' },
  ],
  processSteps: [
    { num: '01', title: 'Знакомство', text: 'Созваниваемся, разбираю ваш бизнес, клиентов и конкурентов. Договариваемся о задачах, цене и сроках — всё фиксируем в договоре.', duration: '1–2 дня' },
    { num: '02', title: 'Дизайн', text: 'Рисую дизайн с нуля: сначала главная, потом остальные страницы. Вносим правки, пока вам не понравится.', duration: '3–5 дней' },
    { num: '03', title: 'Разработка', text: 'Собираю сайт по утверждённому дизайну, подключаю формы, админку и всё, что нужно для заявок.', duration: '5–14 дней' },
    { num: '04', title: 'Проверка', text: 'Проверяю на телефонах и компьютерах, ускоряю загрузку, настраиваю SEO: мета-теги, разметку, карту сайта.', duration: '1–2 дня' },
    { num: '05', title: 'Запуск', text: 'Публикую сайт, подключаю Метрику и Вебмастер, показываю, как самому менять тексты, цены и фото.', duration: '1 день' },
  ],
  heroTitle1: 'Создание сайтов',
  heroTitle2: 'в Севастополе',
  servicesTitle: 'Разработка сайтов <span class="gradient-text">под ключ</span>',
  servicesDesc: 'Для бизнеса в Севастополе и по всему Крыму разрабатываем лендинги, корпоративные сайты и интернет-магазины. В стоимость входят дизайн, адаптация под телефоны и базовая настройка для поиска.',
}

export const serviceHeadings: Record<string, string> = {
  'landing-page': 'Разработка лендинга под ключ',
  'seo-prodvizhenie': 'Продвижение сайтов в Крыму',
}

// Цены и сроки подставляются одинаково при чтении в Payload и при рендеринге.
// Повторное применение не накапливает скидку или подпись об акции.
export function homeSubtitle(value?: string | null, landing?: EType, corporate?: EType, discount?: number) {
  const offers = [
    landing && `Лендинг от ${rubles(landing.price)}, срок от ${workingDays(landing.days, true)}`,
    corporate && `Корпоративный сайт от ${rubles(corporate.price)}`,
    'Делаем дизайн с нуля, фиксируем цену и сроки в договоре. Первый месяц поддержки бесплатно',
  ]
  let text = value?.trim() || offers.filter(Boolean).join('. ') + '.'
  if (landing) {
    text = text.replace(/(лендинг[а-яё-]*\s+от\s+)[\d\s]+₽/iu, (_, prefix) => prefix + rubles(landing.price))
      .replace(/(лендинг[а-яё-]*\s+от\s+[\d\s]+₽, срок от )\d+ (?:рабочего дня|рабочих дней)/iu, (_, prefix) => prefix + workingDays(landing.days, true))
  }
  if (corporate) text = text.replace(/(корпоративн[а-яё]+\s+сайт[а-яё]*\s+от\s+)[\d\s]+₽/iu, (_, prefix) => prefix + rubles(corporate.price))
  text = text.replace(/\s*Цены указаны с новогодней скидкой [\d.,]+%\.$/u, '')
  return discount && text.includes('₽') ? text + (/[.!?…]$/.test(text) ? '' : '.') + ` Цены указаны с новогодней скидкой ${discount}%.` : text
}

export function homeDescription(landing?: EType) {
  const offer = landing ? `Лендинг от ${rubles(landing.price)}, срок от ${workingDays(landing.days, true)}. ` : ''
  return `Веб-студия GeoBit в Севастополе. ${offer}Сравните цены на разработку сайтов, посмотрите работы и рассчитайте свой проект.`
}

export function hubDescription(price?: string) {
  return `Сколько стоит создание сайта в Крыму? ${price ? `Лендинг от ${price}. ` : ''}Сравните цены и сроки для четырёх форматов, изучите примеры смет и рассчитайте свой проект.`
}

export function seoDescription(price?: string) {
  return `Продвижение сайтов в Яндексе и Google для бизнеса в Крыму.${price ? ` От ${price} в месяц.` : ''} Сравните тарифы и узнайте, какие работы и отчёты входят в стоимость.`
}

export const isHomeDescription = (value?: string | null) => !value || value === homeDescription() ||
  value.replace(/Лендинг от [\d\s]+₽, срок от \d+ (?:рабочего дня|рабочих дней)\. /u, '') === homeDescription()

export const isHubDescription = (value?: string | null) => !value ||
  value.replace(/Лендинг от [\d\s]+₽\. /u, '') === hubDescription()

export const isSeoDescription = (value?: string | null) => !value ||
  value.replace(/ От [\d\s]+₽ в месяц\./u, '') === seoDescription()
