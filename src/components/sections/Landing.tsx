/**
 * Посадочная страница: город Крыма или отрасль (коллекция landings).
 * Используется в /sozdanie-sajtov/ (регион) и /sozdanie-sajtov/[slug]/.
 */
import PriceDisplay from '@/components/PriceDisplay'
import { AnswerBox } from '@/components/sections/Aeo'
import { Breadcrumbs, JsonLd, faqSchema, topFaq } from '@/components/Common'
import LegacyScripts from '@/components/LegacyScripts'
import { estimateHref } from '@/lib/estimator'
import { PlanModal } from '@/components/sections/Pages'
import { ServiceCaseList } from '@/components/sections/ServiceCaseList'
import ServiceFormats from '@/components/sections/ServiceFormats'
import { priceExamplesFor, WebsitePriceExamples } from '@/components/sections/WebsitePriceExamples'
import { CAFE_LANDING_SLUG, FEATURED_CLIENT_CASE_SLUG, pickedClientCases } from '@/lib/project-cases'
import { getEstimatorConfig, getLandings, getProjects, getServicesWithRates } from '@/lib/payload'
import { discountMoneyText, startingRubles, syncRateFaq, withDiscountedPrice } from '@/lib/site-rates'
import { breadcrumbSchema } from '@/lib/seo'
import { LANDING_HUB, SITE_URL, mediaUrl, paths, stripTags } from '@/lib/util'
import type { Landing } from '@/payload-types'

const grad = { background: 'linear-gradient(135deg,var(--accent-pink),var(--accent-purple),var(--accent-cyan))', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' } as const
const iconOf = (i?: string | null) => (i && /^fa[srbl]? /.test(i) ? i : `fas ${i || 'fa-location-dot'}`)
const ICONS = ['fa-route', 'fa-bullhorn', 'fa-lightbulb', 'fa-gem', 'fa-mobile-screen', 'fa-magnifying-glass']
const TONES = ['pink', 'purple', 'cyan']
const DEFAULT_SERVICES = ['landing-page', 'corp-site', 'shops']
const FEATURED_INDUSTRIES = new Map([
  [CAFE_LANDING_SLUG, 'Сайт для кафе или кофейни'],
  ['dlya-gruzoperevozok', 'Сайт для грузоперевозок'],
  ['dlya-avtoservisa', 'Сайт для детейлинга и автосервиса'],
])
// 3D-визуализации, отрендеренные для посадочных (public/landing-3d/<slug>.webp)
const VISUAL_3D = ['krym', 'simferopol', 'yalta', 'evpatoriya', 'feodosiya', 'kerch', 'dlya-kafe', 'dlya-gostinic', 'dlya-ekskursij', 'dlya-avtoservisa', 'dlya-stomatologii', 'dlya-salona-krasoty', 'dlya-stroitelnoj-kompanii', 'dlya-restorana', 'dlya-yurista', 'dlya-psihologa', 'dlya-onlajn-shkoly', 'dlya-fotografa', 'dlya-gruzoperevozok', 'dlya-turagentstva']

/** «Сезонность. Гостиницы…» → заголовок «Сезонность» + текст */
function splitHead(t: string): { head: string; text: string } {
  const m = t.match(/^([^.!?\n]{3,48})[.:—–-]\s+([\s\S]+)$/)
  return m ? { head: m[1].trim(), text: m[2].trim() } : { head: '', text: t }
}

function paras(t: string): string[] {
  return String(t || '')
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .filter(Boolean)
}

export async function LandingView({ doc }: { doc: Landing }) {
  const [all, services, projects, cfg] = await Promise.all([getLandings(), getServicesWithRates(), getProjects(), getEstimatorConfig()])
  const isHub = doc.slug === LANDING_HUB
  const priceExamples = isHub ? priceExamplesFor(cfg) : []
  const isTransport = doc.slug === 'dlya-gruzoperevozok'
  const isCafe = doc.slug === CAFE_LANDING_SLUG
  const baseOffer = (isHub || isTransport) && services.find((s) => s.slug === 'landing-page' && s.price)
  const { price, priceDiscount, duration } = baseOffer || withDiscountedPrice(doc, cfg.discountPercent)
  const transportCalculator = isTransport && cfg.features.some((f) => f.key === 'calc')
  const url = `${SITE_URL}${paths.landing(doc.slug)}`
  const hub = all.find((l: any) => l.slug === LANDING_HUB)
  const hubLabel = hub?.cardTitle || 'Создание сайтов в Крыму'
  const name = doc.cardTitle || doc.title

  const ex = doc.explainer || {}
  const exP = paras(ex.text || '')
  const exPoints: string[] = (ex.points || []).map((p: any) => p.text).filter(Boolean)
  const features: any[] = (doc.features || []).filter((f: any) => f.title)
  const steps: any[] = doc.steps || []
  const faqs = topFaq(syncRateFaq([...(doc.faq || []), ...(doc.meta?.faq || [])].filter((f: any) => f.q), cfg))
  const img = mediaUrl(doc.image, 'wide') || mediaUrl(doc.image)
  const visual3d = !img && VISUAL_3D.includes(doc.slug) ? `/landing-3d/${doc.slug}.webp` : ''

  const picked = (doc.services || []).flatMap((value) => {
    const service = services.find((item) => item.id === (typeof value === 'number' ? value : value.id))
    return service ? [service] : []
  })
  const svc = picked.length ? picked : DEFAULT_SERVICES.map((s) => services.find((x: any) => x.slug === s)).filter(Boolean)
  const coffeeCase = isCafe || isHub ? projects.find((project) => project.slug === FEATURED_CLIENT_CASE_SLUG) : undefined
  const cases = pickedClientCases(projects, [...(coffeeCase ? [coffeeCase] : []), ...(doc.cases || [])]).slice(0, 4)

  const cities = all.filter((l: any) => l.kind === 'city' && l.id !== doc.id)
  const simferopol = cities.find((city) => city.slug === 'simferopol')
  const seoService = services.find((service) => service.slug === 'seo-prodvizhenie')
  const industries = all.filter((l: any) => l.kind === 'industry' && l.id !== doc.id)
  const highlightedIndustries = isHub ? industries.filter((l) => FEATURED_INDUSTRIES.has(l.slug)) : []
  const remainingIndustries = industries.filter((l) => !highlightedIndustries.includes(l))

  const schemaPrice = startingRubles(price)
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: doc.title,
    serviceType: 'Создание сайтов',
    description: stripTags(doc.shortDesc || ''),
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: doc.place ? [{ '@type': 'City', name: doc.place }] : [{ '@type': 'AdministrativeArea', name: 'Крым' }, { '@type': 'Country', name: 'Россия' }],
    url,
    ...(schemaPrice !== undefined ? { offers: { '@type': 'Offer', priceCurrency: 'RUB', price: schemaPrice } } : {}),
  }
  const crumbs = isHub ? [{ label: name }] : [{ label: hubLabel, href: paths.landing(LANDING_HUB) }, { label: name }]

  return (
    <main id="main" role="main">
      <section className="section-padding" style={{ paddingTop: 140 }}>
        <div className="container">
          <Breadcrumbs items={crumbs} />

          <div style={{ marginTop: 24, display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 64, alignItems: 'center' }} className="service-hero-grid">
            <div>
              <span className="section-tag" style={{ marginBottom: 16, display: 'inline-block' }}>
                <i className={iconOf(doc.icon)}></i> {doc.kind === 'industry' ? 'Сайты для бизнеса' : doc.place || 'Крым'}
              </span>
              <h1 style={{ fontFamily: 'var(--font-main)', fontSize: 'clamp(2rem,4vw,3.4rem)', fontWeight: 800, lineHeight: 1.12, marginBottom: 20 }}>{doc.title}</h1>
              {doc.shortDesc && <p className="service-lead">{discountMoneyText(doc.shortDesc, cfg.discountPercent)}</p>}
              {!isHub && !isTransport && <AnswerBox text={discountMoneyText(doc.meta?.answer, cfg.discountPercent)} />}
              {(price || duration) && (
                <dl className="gb-land-offer">
                  {price && (
                    <div>
                      <dt>{baseOffer ? 'Лендинг' : 'Стоимость'}</dt>
                      <dd><PriceDisplay price={price} discount={priceDiscount} from /></dd>
                    </div>
                  )}
                  {duration && (
                    <div>
                      <dt>Срок разработки</dt>
                      <dd>от {duration.replace(/^от\s+/iu, '')}</dd>
                    </div>
                  )}
                </dl>
              )}
              {transportCalculator && <p className="gb-land-offer-note">В базовую цену входит сайт с формой заявки. Калькулятор перевозки рассчитывается отдельно.</p>}
              <div className="gb-land-actions">
                {isHub && <a href={estimateHref()} className="btn btn-primary btn-lg">Рассчитать стоимость сайта</a>}
                <button type="button" className={`btn ${isHub ? 'btn-outline' : 'btn-primary'} btn-lg`} data-plan-open data-service={doc.title} aria-haspopup="dialog" aria-controls="planModal">
                  <span>{isTransport ? 'Обсудить сайт для перевозок' : 'Обсудить проект'}</span>
                  <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </button>
                {!isHub && <a href={estimateHref(isTransport ? 'landing' : undefined, transportCalculator ? 'calc' : undefined)} className="btn btn-outline btn-lg">{transportCalculator ? 'Рассчитать сайт с калькулятором' : 'Рассчитать стоимость'}</a>}
              </div>
              {isHub && (
                <div className="gb-land-chips gb-price-shortcuts">
                  <a href={paths.landing(LANDING_HUB) + '#service-formats'}>Сравнить цены и сроки</a>
                  {priceExamples.length > 0 && <a href={paths.landing(LANDING_HUB) + '#website-price-examples'}>Примеры смет</a>}
                </div>
              )}
            </div>
            {visual3d ? (
              <div className="gb-land-3d">
                <img src={visual3d} alt="" width={900} height={800} decoding="async" fetchPriority="high" />
              </div>
            ) : (
              <div className={`gb-land-visual${img ? '' : ' gb-land-visual--icon'}`}>
                {img ? <img src={img} alt={doc.title} width={600} height={500} loading="lazy" /> : <i className={iconOf(doc.icon)} style={grad}></i>}
              </div>
            )}
          </div>

          {isHub && (
            <>
              <ServiceFormats services={services} discountPercent={cfg.discountPercent} embedded />
              <WebsitePriceExamples cfg={cfg} available={priceExamples} />
              {(seoService || simferopol) && (
                <div className="gb-land-chips gb-price-shortcuts">
                  {simferopol && <a href={paths.landing(simferopol.slug)}>Разработка сайтов в Симферополе</a>}
                  {seoService && <a href={paths.service(seoService.slug)}>SEO-продвижение сайтов в Крыму</a>}
                </div>
              )}
            </>
          )}
          {highlightedIndustries.length > 0 && (
            <section className="gb-land-block" aria-labelledby="gb-land-industry-title">
              <h2 className="section-title" id="gb-land-industry-title">Сайты для вашей отрасли</h2>
              <div className="gb-land-chips">
                {highlightedIndustries.map((l) => (
                  <a key={l.id} href={paths.landing(l.slug)}>{FEATURED_INDUSTRIES.get(l.slug) ?? l.title}</a>
                ))}
              </div>
            </section>
          )}
          <ServiceCaseList cases={cases} title={cases.length === 1 && cases[0].slug === coffeeCase?.slug ? 'Как устроен сайт кофейни «Кофе Бу»' : undefined} />

          {(ex.title || exP.length > 0) && (
            <div className="svc-explainer-v2 gb-land-ex">
              <div className="svc-ex2-top">
                <div className="svc-ex2-head">
                  <span className="section-tag">
                    <i className="fas fa-circle-info"></i> {doc.kind === 'industry' ? 'Специфика' : doc.kind === 'region' ? 'Особенности Крыма' : 'О работе в городе'}
                  </span>
                  {ex.title && <h2 className="svc-ex2-title">{ex.title}</h2>}
                </div>
                {exP[0] && <div className="svc-ex2-lead">{exP[0]}</div>}
              </div>
              {exP.length > 1 && (
                <div className={`gb-feat3 gb-feat3--${Math.min(exP.length - 1, 4)}`}>
                  {exP.slice(1).map((t, i) => {
                    const { head, text } = splitHead(t)
                    return (
                      <div className="gb-feat3__card" key={i}>
                        <div className="gb-feat3__top">
                          <span className="gb-feat3__num">{String(i + 1).padStart(2, '0')}</span>
                          <span className={`svc-ex2-ico gb-tone-${TONES[i % 3]}`}>
                            <i className={`fas ${ICONS[i % ICONS.length]}`}></i>
                          </span>
                        </div>
                        {head && <h3>{head}</h3>}
                        <div className="svc-ex2-text">{text}</div>
                      </div>
                    )
                  })}
                </div>
              )}
              {exPoints.length > 0 && (
                <div className="gb-short">
                  <div className="gb-short__label">
                    <span className="svc-ex2-ico gb-tone-cyan">
                      <i className="fas fa-bolt"></i>
                    </span>
                    <span>Коротко</span>
                  </div>
                  <ul className="gb-short__list">
                    {exPoints.map((pt, i) => (
                      <li key={i}>
                        <i className="fas fa-check"></i>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {features.length > 0 && (
            <div className="gb-land-block">
              <h2 className="section-title">{doc.featuresTitle || 'Что должно быть на сайте'}</h2>
              <div className="gb-land-feats">
                {features.map((f, i) => (
                  <div className="gb-land-feat" key={i}>
                    <span className={`svc-ex2-ico gb-tone-${TONES[i % 3]}`}>
                      <i className={`fas ${ICONS[(i + 2) % ICONS.length]}`}></i>
                    </span>
                    <h3>{f.title}</h3>
                    {f.text && <p>{f.text}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isHub && svc.length > 0 && (
            <div className="gb-land-block">
              <h2 className="section-title">Какой сайт подойдёт</h2>
              <div className="gb-land-svc">
                {svc.map((s: any) => (
                  <a key={s.id} href={paths.service(s.slug)} className="gb-land-svc-card">
                    <span className="gb-land-svc-ico">
                      <i className={s.icon && /^fa[srbl]? /.test(s.icon) ? s.icon : `fas ${s.icon || 'fa-code'}`}></i>
                    </span>
                    <h3>{s.title}</h3>
                    {(s.shortDesc || s.excerpt) && <p>{stripTags(s.shortDesc || s.excerpt).split(/\s+/).slice(0, 22).join(' ')}</p>}
                    <div className="gb-land-svc-foot">
                      {s.price && <PriceDisplay price={s.price} discount={s.priceDiscount} from />}
                      {s.duration && <span>от {s.duration}</span>}
                      <i className="fas fa-arrow-right"></i>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {steps.length > 0 && (
            <div className="gb-land-block">
              <h2 className="section-title">Как мы работаем</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 20 }} className="service-steps-grid">
                {steps.map((st, i) => (
                  <div key={i} style={{ padding: '28px 24px', borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontFamily: 'var(--font-main)', fontSize: '2.2rem', fontWeight: 800, ...grad, marginBottom: 10 }}>{String(i + 1).padStart(2, '0')}</div>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{st.title}</h3>
                    {st.text && <p style={{ color: 'var(--gray-2)', fontSize: '0.95rem', lineHeight: 1.6 }}>{st.text}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {faqs.length > 0 && (
            <div className="gb-land-block">
              <h2 className="section-title">Частые вопросы</h2>
              <div className="service-faq">
                {faqs.map((f, i) => (
                  <details key={i} style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: '20px 24px', marginBottom: 14, background: 'rgba(255,255,255,0.03)' }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 600, fontSize: '1.05rem', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                      {f.q} <i className="fas fa-plus" style={{ color: 'var(--accent-cyan)', flexShrink: 0 }}></i>
                    </summary>
                    {f.a && <p style={{ color: 'var(--gray-2)', lineHeight: 1.7, marginTop: 16 }}>{f.a}</p>}
                  </details>
                ))}
              </div>
              <JsonLd data={faqSchema(faqs)} />
            </div>
          )}

          {(cities.length > 0 || remainingIndustries.length > 0) && (
            <div className="gb-land-block gb-land-links">
              {cities.length > 0 && (
                <div>
                  <h2 className="gb-land-links-title">
                    <i className="fas fa-map-location-dot"></i> Работаем по всему Крыму
                  </h2>
                  <div className="gb-land-chips">
                    {!isHub && hub && <a href={paths.landing(LANDING_HUB)}>Весь Крым</a>}
                    <a href="/">Севастополь</a>
                    {cities.map((c: any) => (
                      <a key={c.id} href={paths.landing(c.slug)}>
                        {c.cardTitle || c.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
              {remainingIndustries.length > 0 && (
                <div>
                  <h2 className="gb-land-links-title">
                    <i className="fas fa-briefcase"></i> Сайты для отраслей
                  </h2>
                  <div className="gb-land-chips">
                    {remainingIndustries.map((c) => (
                      <a key={c.id} href={paths.landing(c.slug)}>
                        {c.cardTitle || c.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div id="service-cta" style={{ marginTop: 90, textAlign: 'center', padding: '60px 40px', borderRadius: 24, background: 'radial-gradient(ellipse at center,rgba(123,47,255,0.15),rgba(10,8,18,0.3))', border: '1px solid rgba(124,0,255,0.25)' }} className="gb-land-cta">
            <h2 className="section-title" style={{ marginBottom: 16 }}>Обсудим ваш сайт?</h2>
            <p style={{ color: 'var(--gray-2)', fontSize: '1.05rem', marginBottom: 32, marginLeft: 'auto', marginRight: 'auto' }}>Расскажите о задаче. Подберём формат сайта, обсудим состав работ, цену и сроки.</p>
            <button type="button" className="btn btn-primary btn-lg" data-plan-open data-service={doc.title} aria-haspopup="dialog" aria-controls="planModal">
              <span>Обсудить проект</span>
              <i className="fas fa-arrow-right" aria-hidden="true"></i>
            </button>
          </div>
        </div>
      </section>
      <PlanModal service={doc.title} />
      <JsonLd data={schema} />
      <JsonLd
        data={breadcrumbSchema(
          isHub
            ? [{ name: name, url }]
            : [
                { name: hubLabel, url: `${SITE_URL}${paths.landing(LANDING_HUB)}` },
                { name, url },
              ],
        )}
      />
      <LegacyScripts src={['/legacy/js/inline-plan-modal-0.js']} />
    </main>
  )
}
