import type { IndustryPageContent, IndustryVisual } from '@/content/industry-pages'

function ConceptGraphic({ visual }: { visual: IndustryVisual }) {
  const motifs: Record<IndustryVisual, React.ReactNode> = {
    catalog: (
      <>
        <rect x="17" y="21" width="72" height="62" rx="8" />
        <rect x="100" y="21" width="72" height="62" rx="8" />
        <rect x="183" y="21" width="72" height="62" rx="8" />
        <path d="M25 67h49m34 0h48m35 0h46M25 101h42m41 0h43m40 0h45" />
        <circle cx="53" cy="47" r="13" /><circle cx="136" cy="47" r="13" /><circle cx="219" cy="47" r="13" />
      </>
    ),
    calendar: (
      <>
        <rect x="26" y="14" width="219" height="103" rx="11" />
        <path d="M26 40h219m-176-31v20M204 9v20M44 56h18m25 0h18m25 0h18m25 0h18m25 0h12M44 76h18m25 0h18m68 0h18m25 0h12M44 96h18m25 0h18m25 0h18m25 0h18m25 0h12" />
        <rect x="124" y="65" width="30" height="19" rx="5" className="industry-graphic__active" />
      </>
    ),
    map: (
      <>
        <path d="M0 49c48 26 70-12 97-11s41 33 83 21 55-32 92-20M0 90c39 19 75-36 106-19 42 21 65 21 166 4M43 0c-1 35 31 50 38 78 4 15 3 35 15 52M177 0c-12 26-35 33-32 59 3 27 33 33 38 72M228 0c-8 30 12 53 5 80-5 19-1 35 13 50" opacity=".45"/>
        <path d="M33 87l46-31 45 15 44-31 64 12" className="industry-graphic__route" />
        <circle cx="33" cy="87" r="7" className="industry-graphic__active" />
        <circle cx="124" cy="71" r="5" className="industry-graphic__active" />
        <circle cx="232" cy="52" r="7" className="industry-graphic__active" />
      </>
    ),
    gallery: (
      <>
        <rect x="9" y="19" width="118" height="76" rx="8" />
        <rect x="144" y="19" width="118" height="76" rx="8" />
        <path d="M18 86l32-32 19 15 20-20 29 37m35 0 31-32 20 15 20-20 29 37M20 110h60m75 0h60" />
        <circle cx="51" cy="41" r="7" /><circle cx="186" cy="41" r="7" />
      </>
    ),
    workspace: (
      <>
        <rect x="19" y="16" width="73" height="99" rx="8" />
        <rect x="104" y="16" width="149" height="99" rx="8" />
        <path d="M32 40h46m-46 17h30m-30 17h37m48-28h110m-110 43h81m-81 12h67" />
        <rect x="117" y="58" width="110" height="16" rx="5" />
        <path d="M122 66h66" className="industry-graphic__route" />
      </>
    ),
  }

  return <svg className="industry-graphic" viewBox="0 0 272 130" aria-hidden="true" focusable="false">{motifs[visual]}</svg>
}

type IndustryHeroVisualProps = { story: IndustryPageContent; image: string; imageAlt: string }

export function IndustryHeroVisual({ story, image, imageAlt }: IndustryHeroVisualProps) {
  const cover = Boolean(story.cover)
  return (
    <figure className={'industry-visual' + (cover ? ' industry-visual--photo' : '')} data-visual={story.visual}>
      <div className="industry-visual__window">
        <div className="industry-visual__bar">
          <span className="industry-window-controls" aria-hidden="true"><i /><i /><i /></span>
          <span>{story.browserTitle}</span>
        </div>
        <div className="industry-visual__canvas">
          <div className="industry-visual__image">
            <img src={image} alt={imageAlt} width={cover ? 840 : 900} height={cover ? 560 : 800} fetchPriority="high" decoding="async" />
          </div>
          <div className="industry-visual__diagram"><ConceptGraphic visual={story.visual} /></div>
          <div className="industry-visual__caption">
            <i className={'fas ' + story.examples[0].icon} aria-hidden="true" />
            <strong>{story.examples[0].headline}</strong>
          </div>
        </div>
      </div>
      <div className="industry-visual__panel">
        <strong>Разделы сайта</strong>
        <ul>
          {story.examples.map((example) => (
            <li key={example.label}>
              <i className={'fas ' + example.icon} aria-hidden="true" />
              <span>{example.label}</span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="industry-visual__label">Концепция интерфейса</figcaption>
    </figure>
  )
}

export function IndustryDemo({ story }: { story: IndustryPageContent }) {
  return (
    <section className="industry-section industry-demo" id="industry-demo" aria-labelledby="industry-demo-title">
      <div className="industry-section__intro">
        <p className="industry-kicker">Демонстрация будущего сайта</p>
        <h2 id="industry-demo-title">{story.demoTitle}</h2>
        <p>{story.demoHint} Это интерактивный пример.</p>
      </div>
      <fieldset className="industry-demo__modes" aria-label="Вид демонстрации">
        <legend className="industry-visually-hidden">Вид демонстрации</legend>
        <input type="radio" name="industry-viewport" id="industry-viewport-wide" defaultChecked />
        <label htmlFor="industry-viewport-wide"><i className="fas fa-display" aria-hidden="true" /> Компьютер</label>
        <input type="radio" name="industry-viewport" id="industry-viewport-narrow" />
        <label htmlFor="industry-viewport-narrow"><i className="fas fa-mobile-screen" aria-hidden="true" /> Телефон</label>
        <div className="industry-demo__preview">
          <div className="industry-demo__body">
            <header className="industry-demo__bar">
              <span className="industry-window-controls" aria-hidden="true"><i /><i /><i /></span>
              <span>{story.browserTitle}</span>
            </header>
            <div className="industry-demo__grid">
              <div className="industry-demo__art" data-visual={story.visual}>
                <ConceptGraphic visual={story.visual} />
              </div>
              <div className="industry-demo__choices">
                {story.examples.map((example, index) => (
                  <details key={example.label} name="industry-demo-choice" open={index === 0}>
                    <summary>
                      <i className={'fas ' + example.icon} aria-hidden="true" />
                      <span>{example.label}</span>
                      <i className="fas fa-chevron-down industry-summary-arrow" aria-hidden="true" />
                    </summary>
                    <div className="industry-demo__copy">
                      <strong>{example.headline}</strong>
                      <p>{example.description}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </fieldset>
    </section>
  )
}
