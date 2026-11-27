import type { GlobalConfig } from 'payload'
import { isAdmin } from '../access/roles'
import { DEFAULT_TEMPLATES } from '../lib/first-message'

const adminOnly = ({ req }: any) => isAdmin(req.user)

/** Уведомления о заявках в Telegram/MAX и шаблоны первого сообщения клиенту */
export const LeadSettings: GlobalConfig = {
  slug: 'lead-settings',
  label: 'Уведомления и первое сообщение',
  admin: { group: 'Заявки', description: 'Куда приходят уведомления о новых заявках и что написать клиенту первым сообщением.' },
  access: { read: adminOnly, update: adminOnly },
  hooks: {
    afterChange: [
      async () => {
        const { resetChannels } = await import('../lib/notify')
        resetChannels()
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Уведомления',
          description: 'В мессенджеры уходит только номер заявки, услуга, способ связи и сумма расчёта — без имени и телефона клиента. Полные данные — в админке и письмом на почту.',
          fields: [
            { name: 'setup', type: 'ui', admin: { components: { Field: '/components/admin/leads/NotifySetup#NotifySetup' } } },
            {
              type: 'collapsible',
              label: 'Telegram',
              fields: [
                { name: 'tgEnabled', label: 'Отправлять в Telegram', type: 'checkbox', defaultValue: true },
                { type: 'row', fields: [
                  { name: 'tgToken', label: 'Токен бота от @BotFather', type: 'text', admin: { description: 'Вида 1234567890:AAE…  Видят только администраторы' } },
                  { name: 'tgChatId', label: 'Chat ID', type: 'text', admin: { description: 'Нажмите «Найти chat_id» выше — подставится сам' } },
                ] },
                { name: 'tgApiBase', label: 'Свой адрес Bot API (необязательно)', type: 'text', admin: { description: 'Только если api.telegram.org недоступен с сервера: адрес прокси или своего Bot API-сервера' } },
              ],
            },
            {
              type: 'collapsible',
              label: 'MAX',
              fields: [
                { name: 'maxEnabled', label: 'Отправлять в MAX', type: 'checkbox', defaultValue: true },
                { type: 'row', fields: [
                  { name: 'maxToken', label: 'Токен бота MAX', type: 'text', admin: { description: 'Из кабинета business.max.ru → Чат-боты → Интеграция. Видят только администраторы' } },
                  { name: 'maxChatId', label: 'Chat ID', type: 'text', admin: { description: 'Нажмите «Найти chat_id» выше — подставится сам' } },
                ] },
              ],
            },
          ],
        },
        {
          label: 'Первое сообщение клиенту',
          description: 'Текст подбирается по услуге из заявки. Подстановки: {приветствие}, {подпись}, {услуга}, {по_услуге}, {цена_от}, {срок}, {ссылка_расчёт}, {ссылка_бриф}, {портфолио}, {телефон}.',
          fields: [
            { type: 'row', fields: [
              { name: 'signature', label: 'Как представиться', type: 'text', defaultValue: 'Георгий из студии GeoBit', admin: { description: 'Подставляется в {подпись}' } },
              { name: 'portfolioUrl', label: 'Ссылка на портфолио', type: 'text', defaultValue: 'https://getgeobit.ru/portfolio/' },
            ] },
            {
              name: 'autoEmail',
              label: 'Сразу отправлять это сообщение клиенту на почту, если он её указал',
              type: 'checkbox',
              defaultValue: true,
              admin: { description: 'Письмо уходит автоматически после заявки (не больше 2 писем в сутки на один адрес). В мессенджеры бот первым написать клиенту не может — там отправляете вы, кнопкой в заявке.' },
            },
            {
              name: 'templates',
              label: 'Шаблоны',
              labels: { singular: 'Шаблон', plural: 'Шаблоны' },
              type: 'array',
              defaultValue: DEFAULT_TEMPLATES,
              admin: { initCollapsed: true, components: { RowLabel: '/components/admin/leads/NotifySetup#TemplateLabel' } },
              fields: [
                { type: 'row', fields: [
                  { name: 'title', label: 'Название', type: 'text' },
                  { name: 'match', label: 'Слова в услуге', type: 'text', admin: { description: 'Через запятую, например: «визитк, визитка». Пусто — шаблон по умолчанию' } },
                ] },
                { name: 'text', label: 'Текст', type: 'textarea', required: true, admin: { rows: 12 } },
              ],
            },
          ],
        },
      ],
    },
  ],
}
