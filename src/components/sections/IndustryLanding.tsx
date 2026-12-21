import { Breadcrumbs, JsonLd, faqSchema, topFaq } from '@/components/Common'
import LegacyScripts from '@/components/LegacyScripts'
import PriceDisplay from '@/components/PriceDisplay'
import { AnswerBox } from '@/components/sections/Aeo'
import { IndustrySitePlan } from '@/components/sections/IndustrySitePlan'
import { PlanModal } from '@/components/sections/Pages'
import { ServiceCaseList } from '@/components/sections/ServiceCaseList'
import { getIndustryContent, industryGroups, type IndustryGroup, type IndustryPageContent } from '@/content/industry-pages'
import { av } from '@/lib/asset'
import { estimateHref, featureFor, type EConfig } from '@/lib/estimator'
import { getEstimatorConfig, getLandings, getProjects, getServicesWithRates } from '@/lib/payload'
import { CAFE_LANDING_SLUG, FEATURED_CLIENT_CASE_SLUG, pickedClientCases } from '@/lib/project-cases'
import { breadcrumbSchema } from '@/lib/seo'
import { industryRateText, siteRate, startingRubles, syncRateFaq, withDiscountedPrice } from '@/lib/site-rates'
import { LANDING_HUB, SITE_URL, mediaUrl, paths, stripTags } from '@/lib/util'
import type { Landing } from '@/payload-types'

function industryEstimate(cfg: EConfig, industry: string, type?: string, feature?: string) {
  const available = cfg.features.find((item) => item.key === feature)
  return estimateHref(type, type && available && featureFor(available, type) ? feature : undefined, industry)
}

function InquiryButton({ service, children, plan, price, secondary = false }: {
  service: string
  children: React.ReactNode
  plan?: string
  price?: string
  secondary?: boolean
}) {
  return (
    <button type="button" className={secondary ? 'btn btn-outline btn-lg' : 'btn btn-primary btn-lg'} data-plan-open data-service={service}
      data-plan={plan} data-price={price} aria-label={plan ? 'Обсудить формат «' + plan + '»' : undefined} aria-haspopup="dialog" aria-controls="planModal">
      {children}
      <i className="fas fa-arrow-right" aria-hidden="true" />
    </button>
  )
}

function RelatedIndustries({ landings, doc, group }: { landings: Landing[]; doc: Landing; group: IndustryGroup }) {
  const industries = landings.filter((item) => item.kind === 'industry' && item.slug !== doc.slug)
  const related = industries.filter((item) => getIndustryContent(item.slug)?.group === group).slice(0, 3)
  const others = industries.filter((item) => !related.includes(item))
  const cities = landings.filter((item) => item.kind === 'city')
  const groups = (Object.keys(industryGroups) as IndustryGroup[]).map((id) => ({
    label: industryGroups[id],
    items: others.filter((item) => getIndustryContent(item.slug)?.group === id),
  }))
  const ungrouped = others.filter((item) => !getIndustryContent(item.slug))
  if (!industries.length && !cities.length) return null

  return (
    <section className="industry-section industry-related" aria-labelledby="industry-related-title">
      <div className="industry-section__intro">
        <h2 id="industry-related-title">Другие направления</h2>
      </div>
      {related.length > 0 && (
        <ul className="industry-related__primary">
          {related.map((item) => (
            <li key={item.id}>
              <a href={paths.landing(item.slug)}>
                <span>{item.cardTitle || item.title}</span><i className="fas fa-arrow-up-right-from-square" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
      <details>
        <summary>Все отрасли и города <i className="fas fa-chevron-down industry-summary-arrow" aria-hidden="true" /></summary>
        <div className="industry-related__groups">
          {[...groups, { label: 'Другие отрасли', items: ungrouped }].filter((item) => item.items.length).map(({ label, items }) => (
            <div key={label}>
              <h3>{label}</h3>
              <ul>
                {items.map((item) => <li key={item.id}><a href={paths.landing(item.slug)}>{item.cardTitle || item.title}</a></li>)}
              </ul>
            </div>
          ))}
          <div>
            <h3>Города</h3>
            <ul>
              <li><a href={paths.landing(LANDING_HUB)}>Весь Крым</a></li>
              <li><a href="/">Севастополь</a></li>
              {cities.map((city) => <li key={city.id}><a href={paths.landing(city.slug)}>{city.cardTitle || city.title}</a></li>)}
            </ul>
          </div>
        </div>
      </details>
    </section>
  )
}

export async function IndustryLanding({ doc, story }: { doc: Landing; story: IndustryPageContent }) {
  const [landings, services, projects, cfg] = await Promise.all([getLandings(), getServicesWithRates(), getProjects(), getEstimatorConfig()])
  const discount = cfg.discountPercent
  const startingService = services.find((service) => service.slug === 'landing-page' && service.price)
  const offer = startingService || withDiscountedPrice(doc, discount)
  const schemaPrice = startingRubles(offer.price)
  const title = doc.cardTitle || doc.title
  const path = paths.landing(doc.slug)
  const url = SITE_URL + path
  const hubPath = paths.landing(LANDING_HUB)
  const hubLabel = landings.find((item) => item.slug === LANDING_HUB)?.cardTitle || 'Создание сайтов в Крыму'
  const firstRate = siteRate(cfg, story.formats[0])
  const estimate = industryEstimate(cfg, doc.slug, firstRate?.key, story.feature)
  const description = industryRateText(doc.shortDesc, cfg)
  const canEstimateTransport = doc.slug === 'dlya-gruzoperevozok' && estimate.includes('feature=calc')

  const paragraphs = (doc.explainer?.text || '').split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean)
  const [intro, ...points] = paragraphs
  const benefits = doc.explainer?.points?.filter((item) => item.text) || []
  const features = doc.features?.filter((item) => item.title) || []
  const steps = doc.steps?.filter((item) => item.title) || []
  const faqs = topFaq(syncRateFaq([...(doc.faq || []), ...(doc.meta?.faq || [])].filter((item) => item.q && item.a), cfg,
    undefined, (text) => industryRateText(text, cfg)))

  const isCafe = doc.slug === CAFE_LANDING_SLUG
  const showGuide = isCafe && doc.explainer?.title?.startsWith('Как выбрать')
  const coffee = isCafe ? projects.find((project) => project.slug === FEATURED_CLIENT_CASE_SLUG) : undefined
  const cases = pickedClientCases(projects, [...(coffee ? [coffee] : []), ...(doc.cases || [])]).slice(0, 4)
  const caseTitle = cases.length === 1 && cases[0].slug === coffee?.slug ? 'Как устроен сайт кофейни «Кофе Бу»' :
    cases.length === 1 && cases[0].slug === 'autobahn' ? 'Айдентика для автобизнеса' : undefined
  const portfolio = <ServiceCaseList cases={cases} title={caseTitle} />

  const formats = story.formats.flatMap((slug, index) => {
    const service = services.find((item) => item.slug === slug)
    const rate = siteRate(cfg, slug)
    return service && rate ? [{ service, rate, useCase: story.useCases[index] }] : []
  })
  const supplementalServices = (doc.services || []).flatMap((value) => {
    const service = services.find((item) => item.id === (typeof value === 'number' ? value : value.id))
    return service && !formats.some((item) => item.service.id === service.id) ? [service] : []
  })
  const customImage = mediaUrl(doc.image)
  const heroPhoto = '/industry-art/' + story.photoKey + '-hero'

  return (
    <main id="main" className="industry-page">
      <link rel="stylesheet" href={av('/legacy/css/industry.css')} precedence="default" />
      <section className="industry-hero" aria-labelledby="industry-title">
        <picture className="industry-hero__photo" aria-hidden="true">
          {!customImage && <source media="(max-width: 700px)" srcSet={av(heroPhoto + '-small.webp')} />}
          <img src={customImage || av(heroPhoto + '.webp')} alt="" width={2496} height={1248} fetchPriority="high" decoding="async" />
        </picture>
        <div className="container industry-hero__container">
          <Breadcrumbs items={[{ label: hubLabel, href: hubPath }, { label: title }]} />
          <div className="industry-hero__copy">
            <p className="industry-kicker">{story.label}</p>
            <h1 id="industry-title" lang="ru" data-static-heading>{doc.title}</h1>
            {description && <p className="industry-hero__lead">{description}</p>}
            {(offer.price || offer.duration) && (
              <dl className="industry-hero__offer">
                {offer.price && (
                  <div><dt>{startingService ? 'Лендинг' : 'Стоимость'}</dt><dd><PriceDisplay price={offer.price} discount={offer.priceDiscount} from /></dd></div>
                )}
                {offer.duration && (
                  <div><dt>Срок разработки</dt><dd>от {offer.duration.replace(/^от\s+/iu, '')}</dd></div>
                )}
              </dl>
            )}
            {canEstimateTransport && <p className="industry-note">Базовый лендинг включает форму заявки. Калькулятор перевозки рассчитывается отдельно.</p>}
            <div className="industry-actions">
              <InquiryButton service={doc.title}>Обсудить проект</InquiryButton>
              <a className="btn btn-outline btn-lg" href={estimate}>Рассчитать стоимость</a>
            </div>
            {benefits.length > 0 && <ul className="industry-hero__highlights">{benefits.slice(0, 3).map((item) => (
              <li key={item.id || item.text}><i className="fas fa-check" aria-hidden="true" />{item.text}</li>
            ))}</ul>}
          </div>
          <nav className="industry-hero__nav" aria-label="На этой странице">
            {showGuide && <a href="#choose-studio">Как выбрать подрядчика</a>}
            <a href="#industry-site-plan">Что будет на сайте <i className="fas fa-arrow-down" aria-hidden="true" /></a>
            {formats.length > 0 && <a href="#industry-formats">Сравнить форматы</a>}
            {faqs.length > 0 && <a href="#industry-faq">Частые вопросы</a>}
          </nav>
        </div>
      </section>

      <div className="container industry-content">
        {(doc.explainer?.title || intro) && (
          <section className="industry-section industry-context" id={showGuide ? 'choose-studio' : undefined} aria-labelledby="industry-context-title">
            <div className="industry-section__intro">
              <p className="industry-kicker">{showGuide ? 'До подписания договора' : 'Задачи вашего бизнеса'}</p>
              <h2 id="industry-context-title">{doc.explainer?.title || 'Что важно посетителю'}</h2>
            </div>
            <div className="industry-context__body">
              {intro && <p className="industry-context__intro">{industryRateText(intro, cfg)}</p>}
              {points.length > 0 && <ul>{points.map((paragraph, index) => (
                <li key={paragraph}>
                  <i className={'fas ' + story.examples[index % story.examples.length].icon} aria-hidden="true" />
                  <p>{industryRateText(paragraph, cfg)}</p>
                </li>
              ))}</ul>}
              {isCafe && <a className="industry-format__details" href={paths.post('sajt-dlya-kafe')}>Когда нужны бронь и доставка <i className="fas fa-arrow-right" aria-hidden="true" /></a>}
            </div>
          </section>
        )}

        {story.planBeforeFeatures && <IndustrySitePlan story={story} />}

        {features.length > 0 && (
          <section className="industry-section" aria-labelledby="industry-features-title">
            <div className="industry-section__intro">
              <h2 id="industry-features-title">{doc.featuresTitle || 'Что будет на сайте'}</h2>
            </div>
            <ul className="industry-features">
              {features.map((item, index) => (
                <li key={item.id || item.title}>
                  <i className={'fas ' + story.examples[index % story.examples.length].icon} aria-hidden="true" />
                  <h3>{item.title}</h3>
                  {item.text && <p>{industryRateText(item.text, cfg)}</p>}
                  {index === 0 && <a href="#industry-site-plan">Посмотреть структуру <i className="fas fa-arrow-down" aria-hidden="true" /></a>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {!story.planBeforeFeatures && <IndustrySitePlan story={story} />}

        <section className="industry-section industry-benefit" aria-labelledby="industry-benefit-title">
          <div className="industry-section__intro">
            <p className="industry-kicker">Что получает бизнес</p>
            <h2 id="industry-benefit-title">{story.benefit}</h2>
            <p>{story.outcome}</p>
          </div>
          {benefits.length > 0 && <ul>{benefits.map((item) => (
            <li key={item.id || item.text}><i className="fas fa-check" aria-hidden="true" /> {item.text}</li>
          ))}</ul>}
        </section>

        {story.caseBeforeFormats && portfolio}

        {formats.length > 0 && (
          <section className="industry-section" id="industry-formats" aria-labelledby="industry-formats-title">
            <div className="industry-section__intro">
              <h2 id="industry-formats-title">Какой формат сайта подойдёт</h2>
              <p>Стоимость и сроки зависят от состава работ. Ниже указаны базовые варианты.</p>
            </div>
            <div className="industry-formats">
              {formats.map(({ service, rate, useCase }) => (
                <article key={service.id} className="industry-format">
                  <h3>{rate.name}</h3>
                  <p className="industry-format__use">{useCase}</p>
                  {rate.hint && <p>{rate.hint}</p>}
                  <dl>
                    {service.price && <div><dt>Стоимость</dt><dd><PriceDisplay price={service.price} discount={service.priceDiscount} from /></dd></div>}
                    {service.duration && <div><dt>Срок</dt><dd>от {service.duration.replace(/^от\s+/iu, '')}</dd></div>}
                  </dl>
                  <div className="industry-actions industry-format__actions">
                    <a className="btn btn-outline btn-lg" href={industryEstimate(cfg, doc.slug, rate.key, story.feature)} aria-label={'Рассчитать стоимость формата «' + rate.name + '»'}>Рассчитать стоимость</a>
                    <InquiryButton secondary service={doc.title} plan={rate.name}
                      price={service.price ? 'от ' + service.price.replace(/^от\s+/iu, '') : undefined}>Обсудить формат</InquiryButton>
                    <a className="industry-format__details" href={paths.service(service.slug)}>Состав работ <span className="industry-visually-hidden">для формата «{rate.name}»</span><i className="fas fa-arrow-right" aria-hidden="true" /></a>
                  </div>
                </article>
              ))}
            </div>
            {supplementalServices.length > 0 && <p className="industry-supplemental">Дополнительные услуги {supplementalServices.map((service) => (
              <a key={service.id} href={paths.service(service.slug)}>{service.title}</a>
            ))}</p>}
          </section>
        )}

        {!story.caseBeforeFormats && portfolio}

        {steps.length > 0 && (
          <section className="industry-section" aria-labelledby="industry-steps-title">
            <div className="industry-section__intro"><h2 id="industry-steps-title">Как мы работаем</h2></div>
            <ol className="industry-timeline">
              {steps.map((step, index) => (
                <li key={step.id || step.title}>
                  <span className="industry-timeline__number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <div><h3>{step.title}</h3>{step.text && <p>{industryRateText(step.text, cfg)}</p>}</div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section className="industry-section industry-estimate" aria-labelledby="industry-estimate-title">
          <div>
            <h2 id="industry-estimate-title">Рассчитайте стоимость вашего сайта</h2>
            <p>Выберите формат, дизайн и функции. Калькулятор покажет предварительную цену и срок разработки.</p>
          </div>
          <a className="btn btn-primary btn-lg" href={estimate}>Открыть калькулятор <i className="fas fa-arrow-right" aria-hidden="true" /></a>
        </section>

        {(faqs.length > 0 || doc.meta?.answer) && (
          <section className="industry-section industry-faq" id="industry-faq" aria-labelledby="industry-faq-title">
            <div className="industry-section__intro">
              <h2 id="industry-faq-title">Частые вопросы</h2>
              <AnswerBox text={industryRateText(doc.meta?.answer, cfg)} />
            </div>
            {faqs.length > 0 && <div className="industry-faq__list">
              {faqs.map((item) => (
                <details key={item.q}>
                  <summary>{item.q} <i className="fas fa-chevron-down industry-summary-arrow" aria-hidden="true" /></summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>}
            {faqs.length > 0 && <JsonLd data={faqSchema(faqs)} />}
          </section>
        )}

        <RelatedIndustries landings={landings} doc={doc} group={story.group} />

        <section className="industry-section industry-final" id="service-cta" aria-labelledby="industry-final-title">
          <div>
            <p className="industry-kicker">{story.label}</p>
            <h2 id="industry-final-title">{story.ctaTitle}</h2>
            <p>{story.ctaHint}</p>
          </div>
          <div className="industry-actions industry-final__actions">
            <InquiryButton service={doc.title}>Обсудить проект</InquiryButton>
            <a className="btn btn-outline btn-lg" href={estimate}>Рассчитать стоимость</a>
          </div>
        </section>
      </div>

      <PlanModal service={doc.title} />
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Service', name: doc.title, serviceType: 'Создание сайтов',
        description: stripTags(description || ''), provider: { '@id': SITE_URL + '/#organization' },
        areaServed: doc.place ? [{ '@type': 'City', name: doc.place }] : [{ '@type': 'AdministrativeArea', name: 'Крым' }, { '@type': 'Country', name: 'Россия' }],
        url,
        ...(schemaPrice !== undefined && { offers: { '@type': 'Offer', priceCurrency: 'RUB', price: schemaPrice } }),
      }} />
      <JsonLd data={breadcrumbSchema([{ name: hubLabel, url: SITE_URL + hubPath }, { name: title, url }])} />
      <LegacyScripts src={['/legacy/js/inline-plan-modal-0.js']} />
    </main>
  )
}
