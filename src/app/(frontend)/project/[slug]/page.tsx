import { ScrollCover } from '@/components/ScrollCover'
import { av } from '@/lib/asset'
import { AnswerBox } from '@/components/sections/Aeo'
import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { Breadcrumbs, FaqSection, JsonLd } from '@/components/Common'
import LegacyScripts from '@/components/LegacyScripts'
import { AvatarArt, PfCard } from '@/components/sections/Cards'
import Cta from '@/components/sections/Cta'
import { PlanModal, pageFaqs } from '@/components/sections/Pages'
import { findBySlug, getProjects, getProjectTestimonials, cmsRedirect } from '@/lib/payload'
import { breadcrumbSchema, docMeta } from '@/lib/seo'
import { CAFE_LANDING_SLUG, FEATURED_CLIENT_CASE_SLUG, portfolioGroups, projectKind } from '@/lib/project-cases'
import { SITE_URL, autop, mediaUrl, paths } from '@/lib/util'


type P = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params
  const p = await findBySlug('projects', decodeURIComponent(slug))
  return p ? docMeta(p, paths.project(p.slug)) : {}
}

export default async function ProjectPage({ params }: P) {
  const { slug } = await params
  const p = await findBySlug('projects', decodeURIComponent(slug))
  if (!p) {
    const to = await cmsRedirect(`/project/${slug}/`)
    if (to) permanentRedirect(to)
    notFound()
  }
  const [all, faqs, reviews] = await Promise.all([getProjects(), pageFaqs(), getProjectTestimonials(p.id)])
  const catName = p.categories?.[0]?.name || ''
  const results: any[] = (p.results || []).filter((r: any) => r.value)
  const resultTxt = results.map((r) => (r.label ? `${r.value} — ${r.label}` : r.value)).join('. ')
  const cover = mediaUrl(p.cover, 'wide') || mediaUrl(p.cover)
  const isFaza = p.slug === 'faza'
  const isShop = p.slug === 'autobahn-site'
  const video = isFaza && p.hoverVideo ? mediaUrl(p.hoverVideo) : ''
  const displayCat = p.categoryLabel || catName
  const kind = projectKind(p)
  const coffeeCase = p.slug === FEATURED_CLIENT_CASE_SLUG && kind === 'client'
  const cafeService = coffeeCase ? await findBySlug('landings', CAFE_LANDING_SLUG, 0) : null
  const cafeTitle = cafeService?.title || 'Сайт для кафе или кофейни'
  const tsr = [
    { label: 'Задача', text: p.challenge, mod: 'task' },
    { label: isShop ? 'Моя работа в Webbay' : isFaza ? 'Что уже сделано' : 'Что сделала GeoBit', text: p.solution, mod: 'solution' },
    { label: 'Результат', text: resultTxt, mod: 'result' },
  ].filter((i) => i.text)
  const others = portfolioGroups(all)[kind].filter((project) => project.id !== p.id).slice(0, 3)
  const info = [
    ['Клиент', p.client],
    ['Тип проекта', displayCat],
    ['Год', p.year],
    ['Сроки', p.duration],
  ].filter(([, v]) => v)
  return (
    <main id="main" role="main">
      <section className="section-padding pf-single">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Портфолио', href: '/portfolio/' }, { label: p.title }]} />
          <div className="pf-single-hero">
            {coffeeCase && cover ? (
              <ScrollCover title={p.title} cover={cover} full={av('/portfolio-seed/kofebu-coffee.webp')} />
            ) : (
              <div className="pf-single-cover">{cover && <img src={cover} decoding="async" alt={p.title} width={800} height={600} />}</div>
            )}
            <div className="pf-single-text">
              {(kind !== 'other' || catName) && (
                <span className="section-tag pf-single-tag">
                  {isShop ? 'В команде Webbay' : isFaza ? 'В разработке' : kind === 'client' ? 'Клиентский кейс' : kind === 'own' ? 'Собственный проект' : catName}
                </span>
              )}
              <h1 className="pf-single-title">{p.title}</h1>
              <p className="pf-single-lead">{p.excerpt}</p>
              <AnswerBox text={p.meta?.answer} />
              {results.length > 0 && (
                <div className={'pf-single-metrics pf-single-metrics--' + Math.min(results.length, 3)}>
                  {results.map((r, i) => (
                    <div key={i} className="pf-single-metric">
                      <div className="pf-single-metric-val">{r.value}</div>
                      {r.label && <div className="pf-single-metric-lbl">{r.label}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="pf-single-aside">
              <div className="pf-single-info">
                <div className="pf-single-info-list">
                  {info.map(([k, v]) => (
                    <div key={k} className="pf-single-info-row">
                      <span className="k">{k}</span>
                      <span className="v">{v}</span>
                    </div>
                  ))}
                  {p.technologies && (
                    <div className="pf-single-info-row">
                      <span className="k">Технологии</span>
                      <span className="v accent">{p.technologies}</span>
                    </div>
                  )}
                </div>
              </div>
              {coffeeCase && (
                <button type="button" className="btn btn-primary btn-lg" data-plan-open data-service={cafeTitle} aria-haspopup="dialog" aria-controls="planModal">
                  Обсудить сайт для кафе
                </button>
              )}
              {p.url && (
                <a href={p.url} className={`btn ${coffeeCase ? 'btn-outline' : 'btn-primary'} btn-lg`} target="_blank" rel="noopener">
                  <i className="fas fa-external-link-alt" aria-hidden="true"></i> {isFaza ? 'Посмотреть текущую версию' : kind === 'client' ? 'Сайт клиента' : 'Открыть сайт'}
                </a>
              )}
              {isShop && <a href="/services/shops/" className="btn btn-outline btn-lg">Разработка магазина</a>}
              {isShop && <a href="/project/autobahn/" className="btn btn-outline btn-lg">Логотип «Автобана»</a>}
              {isFaza && <a href="/services/corp-site/" className="btn btn-outline btn-lg">Создание многостраничного сайта</a>}
              {cafeService && (
                <a href={paths.landing(cafeService.slug)} className="btn btn-outline btn-lg">
                  Варианты и цены для кафе
                </a>
              )}
            </div>
          </div>

          {video && (
            <video controls playsInline preload="none" aria-label="Видеообзор сайта ФАЗА" poster={cover || undefined}
              src={video} style={{ width: '100%', maxHeight: '80vh', borderRadius: 20, marginTop: 32 }} />
          )}
          {tsr.length > 0 && (
            <div className={`pf-ts-grid pf-ts-grid--${tsr.length}`}>
              {tsr.map((i) => (
                <div key={i.mod} className={`pf-ts-card pf-ts-card--${i.mod}`}>
                  <h3>{i.label}</h3>
                  {i.mod === 'result' ? (
                    <ul className="pf-ts-results">
                      {results.map((r, k) => (
                        <li key={k}>
                          <b>{r.value}</b>
                          {r.label && <span>{r.label}</span>}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>{i.text}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {reviews.length > 0 && (
            <div className="pf-single-block">
              <h3 className="pf-single-section-title">Отзыв клиента</h3>
              <div className="pf-reviews">
                {reviews.map((t: any) => {
                  const photo = mediaUrl(t.photo, 'thumb') || mediaUrl(t.photo)
                  const rating = t.rating || 5
                  return (
                    <figure key={t.id} className="pf-review">
                      <i className="fas fa-quote-left pf-review__q" aria-hidden="true"></i>
                      <div className="pf-review__stars" aria-label={`Оценка ${rating} из 5`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <i key={i} className={i < rating ? 'fas fa-star' : 'far fa-star'}></i>
                        ))}
                      </div>
                      <blockquote className="pf-review__text" dangerouslySetInnerHTML={{ __html: autop(t.text) }} />
                      <figcaption className="pf-review__author">
                        {photo ? <img src={photo} alt={t.name} width={56} height={56} loading="lazy" /> : <AvatarArt name={t.name} size={56} />}
                        <span>
                          <strong>{t.name}</strong>
                          {t.position && <em>{t.position}</em>}
                        </span>
                      </figcaption>
                    </figure>
                  )
                })}
              </div>
            </div>
          )}

          {p.media?.length > 0 && (
            <div className="pf-single-block">
              <h3 className="pf-single-section-title">Как это выглядит</h3>
              <div className="pf-media-blocks">
                {p.media.map((b: any, i: number) => (
                  <div key={i} className="pf-media-block">
                    {b.image && (
                      <div className="pf-media-block__shot">
                        {(coffeeCase || isShop || isFaza) && mediaUrl(b.image) ? (
                          <a className="pf-preview-link" href={mediaUrl(b.image)} target="_blank" rel="noopener" aria-label={`Открыть в полном размере — ${b.image.alt || p.title} (новая вкладка)`}>
                            <img src={mediaUrl(b.image)} alt={b.image.alt || p.title} loading="lazy" decoding="async" />
                          </a>
                        ) : (
                          <img src={mediaUrl(b.image, 'wide') || mediaUrl(b.image)} alt={(typeof b.image === 'object' && b.image?.alt) || p.title} loading="lazy" decoding="async" />
                        )}
                      </div>
                    )}
                    <div className="pf-media-block__desc" dangerouslySetInnerHTML={{ __html: autop(b.desc) }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {p.gallery?.length > 0 && (
            <div className="pf-single-block">
              <h3 className="pf-single-section-title">Скриншоты проекта</h3>
              <div className="pf-single-gallery">
                {p.gallery.map((g: any, i: number) => (
                  <img key={i} src={mediaUrl(g.image, 'wide') || mediaUrl(g.image)} alt={g.image?.alt || p.title} loading="lazy" />
                ))}
              </div>
            </div>
          )}

          {others.length > 0 && (
            <div className="pf-single-others">
              <h3 className="pf-single-section-title">{kind === 'client' ? 'Другие клиентские кейсы' : kind === 'own' ? 'Другие собственные проекты' : 'Другие работы'}</h3>
              <div className="pf-grid">
                {others.map((o) => <PfCard key={o.id} p={o} />)}
              </div>
            </div>
          )}
        </div>
      </section>
      <FaqSection faqs={p.meta?.faq?.length ? p.meta.faq : faqs} />
      <Cta />
      {coffeeCase && <PlanModal service={cafeTitle} />}
      <JsonLd
        data={breadcrumbSchema([
          { name: 'Главная', url: `${SITE_URL}/` },
          { name: 'Портфолио', url: `${SITE_URL}/portfolio/` },
          { name: p.title, url: `${SITE_URL}${paths.project(p.slug)}` },
        ])}
      />
      <LegacyScripts src={coffeeCase ? ['/legacy/js/inline-cta-0.js', '/legacy/js/inline-plan-modal-0.js'] : ['/legacy/js/inline-cta-0.js']} />
    </main>
  )
}
