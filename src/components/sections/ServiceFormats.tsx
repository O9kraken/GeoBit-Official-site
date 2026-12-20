import PriceDisplay from '@/components/PriceDisplay'
import type { Service } from '@/payload-types'
import { av } from '@/lib/asset'
import type { PriceDiscount } from '@/lib/site-rates'
import { paths } from '@/lib/util'

const siteFormats = [
  {
    slug: 'landing-page',
    title: 'Лендинг',
    purpose: 'Если нужно представить одну услугу или запустить рекламу.',
    contents: 'Одна страница с предложением и формой заявки.',
  },
  {
    slug: 'site-vizit',
    title: 'Сайт-визитка',
    purpose: 'Если нужно представить специалиста или небольшую компанию.',
    contents: 'Коротко о компании, список услуг и контакты.',
  },
  {
    slug: 'corp-site',
    title: 'Корпоративный сайт',
    purpose: 'Если у компании несколько услуг и о каждой важно рассказать отдельно.',
    contents: 'Страницы услуг, информация о компании и примеры работ.',
  },
  {
    slug: 'shops',
    title: 'Интернет-магазин',
    purpose: 'Если покупатели должны сами выбирать и заказывать товары.',
    contents: 'Каталог, корзина, оформление заказа и онлайн-оплата.',
  },
] as const

function startingAt(value: string | null | undefined, fallback: string) {
  const text = value?.trim().replace(/^от\s+/i, '')
  return text ? `от\u00a0${text}` : fallback
}

export default function ServiceFormats({ services, discountPercent, embedded = false }: { services: (Pick<Service, 'slug' | 'price' | 'duration'> & { priceDiscount?: PriceDiscount })[]; discountPercent?: number; embedded?: boolean }) {
  const formats = siteFormats.flatMap((format) => {
    const service = services.find((item) => item.slug === format.slug)
    return service ? [{ ...format, service }] : []
  })

  return (
    <section className={embedded ? 'gb-land-block' : 'service-formats'} id="service-formats" aria-labelledby="service-formats-title" tabIndex={-1}>
      {embedded && <link rel="stylesheet" href={av('/legacy/css/inline-services-0.css')} precedence="default" />}
      <div className={embedded ? undefined : 'container'}>
        <h2 className="section-title" id="service-formats-title">{embedded ? 'Сколько стоит разработка сайта в Крыму?' : 'Какой сайт вам подойдёт?'}</h2>
        {formats.length ? (
          <>
            <p className="service-formats-intro">
              {embedded
                ? 'Для рекламы одной услуги подойдёт лендинг. Если клиенты сравнивают услуги, выберите сайт с отдельными страницами. Для заказов с оплатой онлайн подойдёт интернет-магазин.'
                : 'Сравните, для каких задач подходит каждый формат, что входит в работу, сколько она стоит и занимает времени.'}
              {discountPercent ? ` Новогодняя скидка ${discountPercent}% уже учтена в ценах.` : ''}
            </p>
            <div className="service-formats-grid">
              {formats.map(({ slug, title, purpose, contents, service }) => (
                <article className="service-format" key={slug}>
                  <h3>{title}</h3>
                  <p>{purpose}</p>
                  <dl className="service-format-contents">
                    <dt>Что входит</dt>
                    <dd>{contents}</dd>
                  </dl>
                  <dl className="service-format-facts">
                    <div>
                      <dt>Стоимость</dt>
                      <dd><PriceDisplay price={service.price || "По запросу"} discount={service.priceDiscount} from /></dd>
                    </div>
                    <div>
                      <dt>Срок</dt>
                      <dd>{startingAt(service.duration, "По задаче")}</dd>
                    </div>
                  </dl>
                  <a className="btn btn-outline service-format-link" href={paths.service(slug)} aria-label={`Подробнее: ${title}`}>
                    Подробнее <i className="fas fa-arrow-right" aria-hidden="true"></i>
                  </a>
                </article>
              ))}
            </div>
          </>
        ) : (
          <a className="btn btn-outline service-format-link" href="/contacts/">Обсудить формат сайта</a>
        )}
      </div>
    </section>
  )
}
