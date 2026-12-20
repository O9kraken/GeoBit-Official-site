import { estimate, estimateHref, initialEstimateChoice, rubles, workingDays, type EConfig } from '@/lib/estimator'

const examples = [
  {
    type: 'landing',
    title: 'Лендинг для одной услуги',
    description: 'Одна страница с описанием услуги, примерами работ и формой заявки.',
  },
  {
    type: 'vizitka',
    feature: 'map',
    title: 'Сайт-визитка для кафе с картой',
    description: 'Меню, информация о заведении, контакты и карта с адресами.',
  },
  {
    type: 'landing',
    feature: 'calc',
    title: 'Сайт перевозчика с калькулятором',
    description: 'Страница с описанием перевозок, формой заявки и предварительным расчётом по вашим тарифам.',
  },
]

export function priceExamplesFor(cfg: EConfig) {
  return examples.flatMap((example) => {
    const choice = initialEstimateChoice(cfg, example.type, example.feature)
    if (choice.type !== example.type || (example.feature && !choice.features.includes(example.feature))) return []
    return [{ ...example, result: estimate(cfg, choice) }]
  })
}

export function WebsitePriceExamples({ cfg, available }: { cfg: EConfig; available: ReturnType<typeof priceExamplesFor> }) {
  if (!available.length) return null

  return (
    <section className="gb-land-block gb-estimates" id="website-price-examples" aria-labelledby="estimates-title" tabIndex={-1}>
      <h2 className="section-title" id="estimates-title">Примеры смет на разработку сайта</h2>
      <p className="service-formats-intro">
        Выберите похожую задачу и измените расчёт под свой проект. Это предварительные суммы по текущим тарифам.
        {cfg.discountPercent ? ` В расчёт уже включена новогодняя скидка ${cfg.discountPercent}%.` : ''}
      </p>
      <div className="gb-land-feats">
        {available.map(({ title, description, result, type, feature }) => (
          <article key={title} className="gb-land-feat">
            <h3>{title}</h3>
            <p>{description}</p>
            <dl className="gb-estimate-lines">
              {result.lines.map((line, i) => (
                <div key={i}><dt>{line.name}</dt><dd>{rubles(line.price)}</dd></div>
              ))}
              <div className="gb-estimate-total"><dt>Итого</dt><dd>≈ {rubles(result.total)}</dd></div>
            </dl>
            <p>
              {result.low !== result.high && <>От {rubles(result.low)} до {rubles(result.high)}<br /></>}
              Срок {result.daysMin}–{workingDays(result.daysMax)}
            </p>
            <a className="btn btn-outline" href={estimateHref(type, feature)} aria-label={'Изменить смету: ' + title}>Изменить смету</a>
          </article>
        ))}
      </div>
      {cfg.note && <p className="gb-estimate-note">{cfg.note}</p>}
    </section>
  )
}
