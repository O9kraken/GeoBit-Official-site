import type { IndustryPageContent } from '@/content/industry-pages'
import { av } from '@/lib/asset'

export function IndustrySitePlan({ story }: { story: IndustryPageContent }) {
  return (
    <section className="industry-section industry-site-plan" id="industry-site-plan" aria-labelledby="industry-site-plan-title">
      <span className="industry-site-plan__anchor" id="industry-demo" aria-hidden="true" />
      <div className="industry-section__intro">
        <p className="industry-kicker">Что будет на сайте</p>
        <h2 id="industry-site-plan-title">{story.planTitle}</h2>
        <p>{story.planLead}</p>
      </div>
      <div className="industry-site-plan__grid">
        <div className="industry-site-plan__overview">
          <img
            className="industry-site-plan__photo"
            src={av('/industry-art/' + story.photoKey + '-detail.webp')}
            alt={story.detailAlt}
            width={800}
            height={450}
            loading="lazy"
            decoding="async"
          />
          <div className="industry-site-plan__sections">
            <h3>Страницы и разделы</h3>
            <ul>
              {story.siteSections.map((name) => <li key={name}>{name}</li>)}
            </ul>
          </div>
        </div>
        <div className="industry-site-plan__content">
          <ul className="industry-site-plan__examples">
            {story.examples.map((example) => (
              <li key={example.label}>
                <i className={'fas ' + example.icon} aria-hidden="true" />
                <div>
                  <p className="industry-site-plan__category">{example.label}</p>
                  <h3>{example.headline}</h3>
                  <p>{example.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="industry-site-plan__details">
            <h3>Как это работает</h3>
            <p>{story.requestDetails}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
