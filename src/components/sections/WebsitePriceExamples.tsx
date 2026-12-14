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

export function WebsitePriceExamples({ cfg }: { cfg: EConfig }) {
  const available = examples.flatMap((example) => {
    const choice = initialEstimateChoice(cfg, example.type, example.feature)
    if (choice.type !== example.type || (example.feature && !choice.features.includes(example.feature))) return []
    return [{ ...example, result: estimate(cfg, choice) }]
  })
  if (!available.length) return null

  return (
    <section className="gb-land-block" aria-labelledby="website-price-examples">
      <h2 className="section-title" id="website-price-examples">Примеры стоимости сайта</h2>
      <p className="service-formats-intro">
        Цена зависит от числа страниц, дизайна и функций. Примеры рассчитаны по текущим тарифам.
        Точную смету согласуем по составу работ.
      </p>
      <div className="gb-land-feats">
        {available.map(({ title, description, result, type, feature }) => (
          <article key={title} className="gb-land-feat">
            <h3>{title}</h3>
            <p>{description}</p>
            <p><strong>{result.low === result.high ? rubles(result.low) : rubles(result.low) + ' – ' + rubles(result.high)}</strong><br />Срок {result.daysMin}–{workingDays(result.daysMax)}</p>
            <a className="btn btn-outline" href={estimateHref(type, feature)} aria-label={'Изменить смету: ' + title}>Изменить смету</a>
          </article>
        ))}
      </div>
    </section>
  )
}
