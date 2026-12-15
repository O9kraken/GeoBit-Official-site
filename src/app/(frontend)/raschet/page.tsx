import type { Metadata } from 'next'
import { buildMeta } from '@/lib/seo'
import { getEstimatorConfig, getGlobal, hasRegionalPricePage } from '@/lib/payload'
import { ESTIMATOR_PATH } from '@/lib/estimator'
import { Estimator } from '@/components/Estimator'
import { getIndustryContent } from '@/content/industry-pages'
import { LANDING_HUB, paths } from '@/lib/util'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return buildMeta({
    path: ESTIMATOR_PATH,
    title: 'Калькулятор стоимости сайта — цена и сроки за 2 минуты | GeoBit',
    pageTitle: 'Калькулятор стоимости сайта',
    description: 'Отметьте, что нужно на сайте, и сразу увидите стоимость и сроки разработки: лендинг, сайт-визитка, корпоративный сайт, интернет-магазин. Севастополь и Крым.',
  })
}

export default async function RaschetPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const [cfg, site, showRegionalPrices] = await Promise.all([
    getEstimatorConfig(),
    getGlobal<{ phone?: string; telegramUrl?: string }>('settings').catch(() => undefined),
    hasRegionalPricePage(),
  ])
  const one = (v: any) => (Array.isArray(v) ? v[0] : v) as string | undefined
  const ref = one(sp.ref)
  const industrySlug = one(sp.industry)
  const industry = !ref && industrySlug ? getIndustryContent(industrySlug) : undefined
  return (
    <main id="main" role="main" className="es-page">
      <style>{CSS}</style>
      <div className="container">
        <header className="es-head">
          <span className="section-tag">Калькулятор</span>
          {!!cfg.discountPercent && <p className="es-sale">Новогодняя скидка {cfg.discountPercent}% уже учтена в ценах</p>}
          <h1 className="section-title">{cfg.title}</h1>
          {cfg.intro && <p className="section-desc">{cfg.intro}</p>}
          {industry && industrySlug && (
            <p className="es-hint"><a href={paths.landing(industrySlug)}>{industry.label}</a></p>
          )}
          {showRegionalPrices && !ref && !industry && (
            <p className="es-hint"><a href={paths.landing(LANDING_HUB)}>Сравнить форматы и примеры расчёта</a></p>
          )}
        </header>
        <Estimator
          cfg={cfg}
          initialType={one(sp.type)}
          initialFeature={one(sp.feature)}
          industryLabel={industry?.label}
          refId={ref && /^\d+\.[A-Za-z0-9_-]{16}$/.test(ref) ? ref : undefined}
          phone={site?.phone}
          telegramUrl={site?.telegramUrl}
        />
      </div>
    </main>
  )
}

const CSS = `
.es-page {
  padding: 130px 0 90px;
  --es-line: rgba(var(--ink-rgb), .12);
  --es-selected: color-mix(in srgb, var(--accent-purple) 10%, var(--dark-3));
  --es-action: linear-gradient(135deg, var(--accent-purple), var(--accent-pink));
}
.es-head { max-width: 760px; margin: 0 0 34px; }
.es-head .section-title { margin: 10px 0 12px; }
.es-head .section-desc { margin: 0; max-width: 680px; }
.es-sale { margin: 10px 0 0; color: var(--accent-cyan-ink); font-weight: 700; }
.es { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 28px; align-items: start; }
.es-main { display: grid; gap: 22px; }
.es-step { padding: 24px; border-radius: 22px; background: var(--dark-2); border: 1px solid var(--es-line); }
.es-step h2 { display: flex; align-items: center; gap: 12px; margin: 0 0 16px; font-family: var(--font-disp, Unbounded, sans-serif); font-size: 19px; font-weight: 600; color: var(--white); }
.es-step h2 span { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; background: var(--es-selected); color: var(--accent-soft-ink); font-size: 14px; flex: none; }
.es-step h3 { margin: 18px 0 10px; font-size: 13px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--gray-2); }
.es-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; }
.es-card { display: grid; gap: 6px; align-content: start; padding: 16px; border-radius: 16px; border: 1px solid var(--es-line); background: var(--dark-3); color: var(--white); text-align: left; font: inherit; cursor: pointer; transition: border-color .2s, background .2s, transform .2s; }
.es-card:hover { border-color: rgba(var(--ink-rgb), .25); transform: translateY(-1px); }
.es-card b { font-size: 15.5px; }
.es-card small { color: var(--gray-2); font-size: 13px; line-height: 1.45; }
.es-card em { margin-top: 4px; font-style: normal; font-size: 13px; color: var(--accent-cyan-ink); }

.es-pages { display: flex; align-items: center; gap: 18px; }
.es-pages input { flex: 1; accent-color: var(--accent-purple); }
.es-pages b { min-width: 110px; color: var(--white); }
.es-hint { margin: 10px 0 0; color: var(--gray-2); font-size: 13px; line-height: 1.5; }
.es-hint a { color: var(--accent-cyan-ink); }
.es-feats { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 8px; }
.es-feat { display: grid; grid-template-columns: auto 1fr auto; gap: 12px; align-items: start; padding: 13px 14px; border-radius: 14px; border: 1px solid var(--es-line); background: var(--dark-3); color: var(--white); cursor: pointer; transition: border-color .2s, background .2s; }
.es-feat:hover { border-color: rgba(var(--ink-rgb), .25); }
.es-feat input { width: 18px; height: 18px; margin: 1px 0 0; accent-color: var(--accent-purple); }
.es-feat > span { display: grid; gap: 3px; }
.es-feat .gb-price--compact { flex-direction: column; align-items: flex-end; }
.es-feat b { font-size: 14px; font-weight: 600; line-height: 1.35; }
.es-feat small { color: var(--gray-2); font-size: 12.5px; line-height: 1.4; }
.es-feat em { font-style: normal; font-size: 13px; color: var(--white-3); white-space: nowrap; }
.es-card.is-on,
.es-feat.is-on,
.es-method input:checked + span { border-color: var(--accent-purple); background: var(--es-selected); }
.es-feat.is-on em { color: var(--accent-cyan-ink); }
.es-side { position: sticky; top: 100px; scroll-margin-top: 100px; }
.es-sum { display: grid; gap: 10px; padding: 24px; border-radius: 22px; background: var(--dark-3); border: 1px solid var(--es-line); box-shadow: var(--shadow); }
.es-sum__label { margin: 0; color: var(--gray-2); font-size: 13px; text-transform: uppercase; letter-spacing: .08em; }
.es-sum__total { margin: 0; font-family: var(--font-disp, Unbounded, sans-serif); font-size: 34px; font-weight: 700; color: var(--accent-cyan-ink); }
.es-sum__range, .es-sum__days { margin: 0; color: var(--white-3); font-size: 14px; }
.es-sum__days b { color: var(--white); }
.es-sum__lines { display: grid; gap: 6px; margin: 6px 0 0; padding: 12px 0 0; border-top: 1px solid var(--es-line); list-style: none; max-height: 220px; overflow: auto; }
.es-sum__lines li { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; color: var(--white-3); }
.es-sum__lines b { color: var(--white); font-weight: 600; white-space: nowrap; }
.es-sum__note { margin: 0; padding: 10px 12px; border-radius: 12px; background: var(--dark-4); color: var(--gray-2); font-size: 12px; line-height: 1.5; }
.es-form { display: grid; gap: 8px; margin-top: 6px; }
.es-form input:not([type=checkbox]):not([type=radio]), .es-form textarea { width: 100%; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--es-line); background: var(--dark-4); color: var(--white); font: inherit; font-size: 14.5px; }
.es-form :is(input:not([type=checkbox]):not([type=radio]), textarea):focus {
  outline: none;
  border-color: var(--accent-purple);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-purple) 15%, transparent);
}
.es-form :is(input, textarea)::placeholder { color: var(--gray); }
.es-hp { position: absolute !important; left: -9999px !important; width: 1px !important; height: 1px !important; opacity: 0; }
.es-method { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.es-method label { cursor: pointer; }
.es-method input { position: absolute; opacity: 0; pointer-events: none; }
.es-method span { display: block; padding: 9px 0; border-radius: 10px; border: 1px solid var(--es-line); text-align: center; color: var(--white-3); font-size: 13.5px; }
.es-method input:checked + span { color: var(--white); }
.es-method input:focus-visible + span { outline: 2px solid var(--accent-link); }
.es-consent { display: grid; grid-template-columns: auto 1fr; gap: 8px; font-size: 12px; line-height: 1.45; color: var(--gray-2); }
.es-consent a { color: var(--accent-cyan-ink); }
.es-consent input { width: 16px; height: 16px; margin: 1px 0 0; accent-color: var(--accent-purple); }
.es-send { margin-top: 4px; padding: 15px 18px; border: 0; border-radius: 14px; background: var(--es-action); color: var(--on-accent); font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; transition: filter .2s, transform .2s; }
.es-send:hover { filter: brightness(1.08); transform: translateY(-1px); }
.es-send:disabled { opacity: .6; cursor: progress; }
.es-card:focus-visible,
.es-send:focus-visible,
.es-bar a:focus-visible { outline: 2px solid var(--accent-link); outline-offset: 3px; }
.es-err { margin: 0; color: #ff6b9a; font-size: 13px; }
.es-done { padding: 16px; border-radius: 14px; background: color-mix(in srgb, var(--accent-green) 7%, var(--dark-3)); border: 1px solid color-mix(in srgb, var(--accent-green) 25%, transparent); }
.es-done b { color: var(--white); }
.es-done p { margin: 6px 0 0; color: var(--white-3); font-size: 14px; line-height: 1.5; }
.es-done a { color: var(--accent-cyan-ink); }
.es-bar,
.es-bar[hidden] { display: none; }
@media (max-width: 1024px) {
  .es { grid-template-columns: 1fr; }
  .es-side { position: static; }
  .es-bar { position: fixed; left: 12px; right: 12px; bottom: 12px; z-index: 40; display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 12px 14px 12px 18px; border-radius: 16px; background: color-mix(in srgb, var(--dark-3) 94%, transparent); backdrop-filter: blur(10px); border: 1px solid var(--es-line); color: var(--white-3); font-size: 14px; box-shadow: var(--shadow); }
  .es-bar b { color: var(--white); }
  .es-bar a { padding: 9px 14px; border-radius: 11px; background: var(--es-action); color: var(--on-accent); font-weight: 700; text-decoration: none; }
}
@media (max-width: 560px) {
  .es-page { padding-top: 100px; }
  .es-step, .es-sum { padding: 18px; border-radius: 18px; }
  .es-cards, .es-feats { grid-template-columns: 1fr; }
  .es-sum__total { font-size: 28px; }
}
`
