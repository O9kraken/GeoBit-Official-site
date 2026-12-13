import type { GlobalConfig } from 'payload'
import { anyone } from '../access'
import { isAdmin } from '../access/roles'
import { DEFAULT_ESTIMATOR, DEFAULT_SERVICE_DISCOUNT } from '../lib/estimator'

const key = { name: 'key', label: 'Ключ', type: 'text' as const, required: true, admin: { width: '16%' } }
const name = { name: 'name', label: 'Название', type: 'text' as const, required: true }
const hint = { name: 'hint', label: 'Подсказка', type: 'text' as const }

/** Квиз-калькулятор для клиентов (/raschet/): типы сайтов, функции, дизайн, сроки */
export const Estimator: GlobalConfig = {
  slug: 'estimator',
  label: 'Квиз расчёта стоимости',
  admin: { group: 'Заявки', description: 'Основной калькулятор /raschet/. Цены и рабочие дни четырёх типов сайтов используются также в карточках услуг и FAQ. Расчёт приходит вам заявкой.' },
  access: { read: anyone, update: ({ req }) => isAdmin(req.user) || (req.user as any)?.role === 'manager' },
  fields: [
    { name: 'share', type: 'ui', admin: { components: { Field: '/components/admin/leads/EstimatorShare#EstimatorShare' } } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Тексты',
          fields: [
            { name: 'title', label: 'Заголовок', type: 'text', defaultValue: DEFAULT_ESTIMATOR.title },
            { name: 'intro', label: 'Подзаголовок', type: 'textarea', defaultValue: DEFAULT_ESTIMATOR.intro },
            { name: 'note', label: 'Что входит в цену', type: 'textarea', defaultValue: DEFAULT_ESTIMATOR.note },
            { name: 'discountPercent', label: 'Скидка на услуги, %', type: 'number', required: true, min: 0, max: 100, defaultValue: DEFAULT_SERVICE_DISCOUNT, admin: { description: 'Применяется к базовым ценам услуг, тарифов и калькулятора. Укажите 0, чтобы отключить скидку.' } },
            { name: 'spread', label: 'Разброс цены, ±%', type: 'number', defaultValue: 10, admin: { description: 'Клиент видит «от … до …» вокруг расчётной суммы' } },
          ],
        },
        {
          label: 'Типы сайтов',
          fields: [
            {
              name: 'types', label: 'Типы сайтов', labels: { singular: 'Тип', plural: 'Типы' }, type: 'array', defaultValue: DEFAULT_ESTIMATOR.types,
              fields: [
                { type: 'row', fields: [key, name, { name: 'price', label: 'Цена, ₽', type: 'number', required: true }, { name: 'days', label: 'Срок, раб. дней', type: 'number', required: true }] },
                hint,
                { type: 'row', fields: [
                  { name: 'pages', label: 'Страниц в цене', type: 'number', defaultValue: 1 },
                  { name: 'maxPages', label: 'Максимум страниц', type: 'number', defaultValue: 1 },
                  { name: 'pagePrice', label: 'Доп. страница, ₽', type: 'number', defaultValue: 0 },
                  { name: 'pageDays', label: 'Доп. страница, дней', type: 'number', defaultValue: 0 },
                ] },
              ],
            },
          ],
        },
        {
          label: 'Функции',
          fields: [
            {
              name: 'features', label: 'Функции и доп. услуги', labels: { singular: 'Функция', plural: 'Функции' }, type: 'array', defaultValue: DEFAULT_ESTIMATOR.features,
              admin: { initCollapsed: true },
              fields: [
                { type: 'row', fields: [key, name, { name: 'price', label: 'Цена, ₽', type: 'number', required: true }, { name: 'days', label: 'Дней', type: 'number', defaultValue: 0 }] },
                { type: 'row', fields: [
                  { name: 'group', label: 'Раздел', type: 'select', defaultValue: 'func', options: [
                    { label: 'Функции сайта', value: 'func' }, { label: 'Интеграции', value: 'integr' }, { label: 'Контент', value: 'content' }, { label: 'Продвижение и поддержка', value: 'promo' },
                  ] },
                  { name: 'types', label: 'Только для типов', type: 'text', admin: { description: 'Ключи через запятую: vizitka, corp. Пусто — для всех' } },
                  { name: 'perPage', label: 'Цена за каждую страницу', type: 'checkbox' },
                ] },
                hint,
              ],
            },
          ],
        },
        {
          label: 'Дизайн и сроки',
          fields: [
            {
              name: 'designs', label: 'Уровни дизайна', labels: { singular: 'Уровень', plural: 'Уровни' }, type: 'array', defaultValue: DEFAULT_ESTIMATOR.designs,
              fields: [
                { type: 'row', fields: [key, name, { name: 'mult', label: 'Множитель цены', type: 'number', defaultValue: 1, admin: { step: 0.05 } }, { name: 'days', label: '± дней', type: 'number', defaultValue: 0 }] },
                hint,
              ],
            },
            {
              name: 'speeds', label: 'Срочность', labels: { singular: 'Вариант', plural: 'Варианты' }, type: 'array', defaultValue: DEFAULT_ESTIMATOR.speeds,
              fields: [
                { type: 'row', fields: [key, name, { name: 'priceMult', label: 'Множитель цены', type: 'number', defaultValue: 1, admin: { step: 0.05 } }, { name: 'daysMult', label: 'Множитель срока', type: 'number', defaultValue: 1, admin: { step: 0.05 } }] },
                hint,
              ],
            },
          ],
        },
      ],
    },
  ],
}
