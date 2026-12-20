import { ESTIMATOR_PATH, rubles, workingDays } from '@/lib/estimator'
import { portfolioGroups, spotlightCase } from '@/lib/project-cases'
import { discountMoneyText, siteRate, syncRateFaq } from '@/lib/site-rates'
import type { Metadata } from 'next'
import LegacyScripts from '@/components/LegacyScripts'
import Cta from '@/components/sections/Cta'
import Dock from '@/components/sections/Dock'
import { priceExamplesFor } from '@/components/sections/WebsitePriceExamples'
import {
  AboutSection,
  AdvantagesSection,
  BlogPreviewSection,
  Hero,
  HomeFaq,
  PortfolioSection,
  ProcessSection,
  ServicesSection,
  TestimonialsSection,
} from '@/components/sections/Home'
import { getEstimatorConfig, getGlobal, getPosts, getProjects, getServicesWithRates, getTeam, hasRegionalPricePage, getTestimonials } from '@/lib/payload'
import { buildMeta } from '@/lib/seo'
import { LANDING_HUB, paths } from '@/lib/util'


export async function generateMetadata(): Promise<Metadata> {
  const [h, cfg] = await Promise.all([getGlobal<any>('home'), getEstimatorConfig()])
  const landing = siteRate(cfg, 'landing-page')
  const offer = landing ? `Лендинг от ${rubles(landing.price)}, срок от ${workingDays(landing.days, true)}. ` : ''
  const saved = h?.seo?.description?.trim()
  // Меняем только прежнее штатное описание. Редактор может задать своё в Payload.
  const description = !saved || saved === 'Разрабатываем сайты под ключ в Севастополе — лендинги, корпоративные сайты и интернет-магазины. Посмотрите работы GeoBit и рассчитайте стоимость своего проекта.'
    ? `Веб-студия GeoBit в Севастополе. ${offer}Сравните цены на разработку сайтов, посмотрите работы и рассчитайте свой проект.`
    : discountMoneyText(saved, cfg.discountPercent)
  const seo = { ...h?.seo, title: discountMoneyText(h?.seo?.title, cfg.discountPercent), description }
  return buildMeta({ path: '/', seo, title: 'Создание сайтов в Севастополе под ключ | GeoBit' })
}

export default async function HomePage() {
  const [h, faqPage, services, projects, team, testimonials, posts, cfg, showRegionalPrices] = await Promise.all([
    getGlobal<any>('home'),
    getGlobal<any>('faq-page'),
    getServicesWithRates(),
    getProjects(),
    getTeam(),
    getTestimonials(),
    getPosts(3),
    getEstimatorConfig(),
    hasRegionalPricePage(),
  ])
  const faqs = syncRateFaq(h?.faq?.length ? h.faq : faqPage?.faq || [], cfg)
  const landing = siteRate(cfg, 'landing-page')
  const corporate = siteRate(cfg, 'corp-site')
  const featured = spotlightCase(portfolioGroups(projects).client)
  return (
    <main id="main" role="main">
      <Hero h={h} landing={landing} corporate={corporate} discountPercent={cfg.discountPercent} />
      {/* Пустой скрипт сразу после первого экрана: браузер на нём отрисовывает уже разобранную часть страницы,
          не дожидаясь разбора остального HTML — первый экран появляется раньше */}
      <script dangerouslySetInnerHTML={{ __html: '/*paint*/' }} />
      <Dock variant="hero" />
      <ServicesSection h={h} services={services} featured={featured} showRegionalPrices={showRegionalPrices} />
      <PortfolioSection projects={projects} />
      <section id="calculator" className="section-padding home-calculator" aria-labelledby="home-calculator-title">
        <div className="container">
          <div className={cfg.discountPercent ? "home-calculator__banner" : "home-calculator__banner home-calculator__banner--single"}>
            <div className="home-calculator__content">
              <h2 className="section-title" id="home-calculator-title">Сколько будет стоить ваш сайт?</h2>
              <p>Выберите тип сайта и нужные функции, чтобы увидеть предварительную стоимость и срок.</p>
              <div className="gb-land-actions">
                <a href={ESTIMATOR_PATH} className="btn btn-primary btn-lg">
                  Рассчитать стоимость <i className="fas fa-arrow-right" aria-hidden="true"></i>
                </a>
                {showRegionalPrices && priceExamplesFor(cfg).length > 0 && <a href={paths.landing(LANDING_HUB) + '#website-price-examples'} className="btn btn-outline btn-lg">Примеры смет</a>}
              </div>
            </div>
            {!!cfg.discountPercent && (
              <p className="home-calculator__offer">
                <strong aria-label={`Новогодняя скидка ${cfg.discountPercent}%`}>−{cfg.discountPercent}%</strong>
                <span>Новогодняя скидка на услуги GeoBit</span>
              </p>
            )}
          </div>
        </div>
      </section>
      <script dangerouslySetInnerHTML={{ __html: '/*y*/' }} />
      <AboutSection h={h} team={team} />
      <script dangerouslySetInnerHTML={{ __html: '/*y*/' }} />
      <ProcessSection h={h} />
      <script dangerouslySetInnerHTML={{ __html: '/*y*/' }} />
      <AdvantagesSection items={h?.advantages || []} />
      <script dangerouslySetInnerHTML={{ __html: '/*y*/' }} />
      <TestimonialsSection items={testimonials} />
      <script dangerouslySetInnerHTML={{ __html: '/*y*/' }} />
      <BlogPreviewSection posts={posts} />
      <script dangerouslySetInnerHTML={{ __html: '/*y*/' }} />
      <HomeFaq h={h} faqs={faqs} />
      <Cta />
      <LegacyScripts
        src={[
          '/legacy/js/inline-about-0.js',
          '/legacy/js/inline-process-0.js',
          '/legacy/js/inline-cta-0.js',
        ]}
      />
    </main>
  )
}
