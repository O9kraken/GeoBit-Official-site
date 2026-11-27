import type { Metadata } from 'next'
import { buildMeta } from '@/lib/seo'
import { payload as getPayload } from '@/lib/payload'
import { mergeConfig } from '@/lib/estimator'
import { Estimator } from '@/components/Estimator'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  return buildMeta({
    path: '/raschet/',
    title: 'Калькулятор стоимости сайта — цена и сроки за 2 минуты | GeoBit',
    pageTitle: 'Калькулятор стоимости сайта',
    description: 'Отметьте, что нужно на сайте, и сразу увидите стоимость и сроки разработки: лендинг, сайт-визитка, корпоративный сайт, интернет-магазин. Севастополь и Крым.',
  })
}

export default async function RaschetPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const p = await getPayload()
  const [g, site]: any[] = await Promise.all([
    p.findGlobal({ slug: 'estimator' as any, depth: 0 }).catch(() => ({})),
    p.findGlobal({ slug: 'settings' as any, depth: 0 }).catch(() => ({})),
  ])
  const cfg = mergeConfig(g)
  const one = (v: any) => (Array.isArray(v) ? v[0] : v) as string | undefined
  const ref = one(sp.ref)
  return (
    <main id="main" role="main" className="es-page">
      <style>{CSS}</style>
      <div className="container">
        <header className="es-head">
          <span className="section-tag">Калькулятор</span>
          <h1 className="section-title">{cfg.title}</h1>
          {cfg.intro && <p className="section-desc">{cfg.intro}</p>}
        </header>
        <Estimator
          cfg={cfg}
          initialType={one(sp.type)}
          refId={ref && /^\d+\.[A-Za-z0-9_-]{16}$/.test(ref) ? ref : undefined}
          phone={site?.phone}
          telegramUrl={site?.telegramUrl}
        />
      </div>
    </main>
  )
}

const CSS = `
.es-page { padding: 130px 0 90px; }
.es-head { max-width: 760px; margin: 0 0 34px; }
.es-head .section-title { margin: 10px 0 12px; }
.es-head .section-desc { margin: 0; max-width: 680px; }
.es { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 28px; align-items: start; }
.es-main { display: grid; gap: 22px; }
.es-step { padding: 24px; border-radius: 22px; background: var(--glass-card, #100e1a9e); border: 1px solid rgba(255,255,255,.08); }
.es-step h2 { display: flex; align-items: center; gap: 12px; margin: 0 0 16px; font-family: var(--font-disp, Unbounded, sans-serif); font-size: 19px; font-weight: 600; color: #fff; }
.es-step h2 span { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px; background: linear-gradient(135deg, var(--accent-pink, #f39), var(--accent-cyan, #00e5ff)); color: #fff; font-size: 14px; flex: none; }
.es-step h3 { margin: 18px 0 10px; font-size: 13px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: rgba(255,255,255,.55); }
.es-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 10px; }
.es-card { display: grid; gap: 6px; align-content: start; padding: 16px; border-radius: 16px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.03); color: #fff; text-align: left; font: inherit; cursor: pointer; transition: border-color .2s, background .2s, transform .2s; }
.es-card:hover { border-color: rgba(255,255,255,.25); transform: translateY(-1px); }
.es-card b { font-size: 15.5px; }
.es-card small { color: rgba(255,255,255,.6); font-size: 13px; line-height: 1.45; }
.es-card em { margin-top: 4px; font-style: normal; font-size: 13px; color: var(--accent-cyan, #00e5ff); }
.es-card.is-on { border-color: transparent; background: linear-gradient(#14101f, #14101f) padding-box, linear-gradient(135deg, var(--accent-pink, #f39), var(--accent-cyan, #00e5ff)) border-box; border: 1px solid transparent; box-shadow: 0 10px 30px rgba(255, 51, 153, .12); }
.es-pages { display: flex; align-items: center; gap: 18px; }
.es-pages input { flex: 1; accent-color: var(--accent-pink, #f39); }
.es-pages b { min-width: 110px; color: #fff; }
.es-hint { margin: 10px 0 0; color: rgba(255,255,255,.55); font-size: 13px; line-height: 1.5; }
.es-hint a { color: var(--accent-cyan, #00e5ff); }
.es-feats { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 8px; }
.es-feat { display: grid; grid-template-columns: auto 1fr auto; gap: 12px; align-items: start; padding: 13px 14px; border-radius: 14px; border: 1px solid rgba(255,255,255,.08); background: rgba(255,255,255,.02); color: #fff; cursor: pointer; transition: border-color .2s, background .2s; }
.es-feat:hover { border-color: rgba(255,255,255,.22); }
.es-feat input { width: 18px; height: 18px; margin: 1px 0 0; accent-color: var(--accent-pink, #f39); }
.es-feat span { display: grid; gap: 3px; }
.es-feat b { font-size: 14px; font-weight: 600; line-height: 1.35; }
.es-feat small { color: rgba(255,255,255,.55); font-size: 12.5px; line-height: 1.4; }
.es-feat em { font-style: normal; font-size: 13px; color: rgba(255,255,255,.75); white-space: nowrap; }
.es-feat.is-on { border-color: rgba(255, 51, 153, .55); background: rgba(255, 51, 153, .07); }
.es-feat.is-on em { color: var(--accent-cyan, #00e5ff); }
.es-side { position: sticky; top: 100px; scroll-margin-top: 100px; }
.es-sum { display: grid; gap: 10px; padding: 24px; border-radius: 22px; background: #0f0c18; border: 1px solid rgba(255,255,255,.1); box-shadow: 0 30px 60px rgba(0,0,0,.35); }
.es-sum__label { margin: 0; color: rgba(255,255,255,.55); font-size: 13px; text-transform: uppercase; letter-spacing: .08em; }
.es-sum__total { margin: 0; font-family: var(--font-disp, Unbounded, sans-serif); font-size: 34px; font-weight: 700; background: linear-gradient(135deg, var(--accent-pink, #f39), var(--accent-cyan, #00e5ff)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.es-sum__range, .es-sum__days { margin: 0; color: rgba(255,255,255,.7); font-size: 14px; }
.es-sum__days b { color: #fff; }
.es-sum__lines { display: grid; gap: 6px; margin: 6px 0 0; padding: 12px 0 0; border-top: 1px solid rgba(255,255,255,.08); list-style: none; max-height: 220px; overflow: auto; }
.es-sum__lines li { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; color: rgba(255,255,255,.7); }
.es-sum__lines b { color: #fff; font-weight: 600; white-space: nowrap; }
.es-sum__note { margin: 0; padding: 10px 12px; border-radius: 12px; background: rgba(255,255,255,.04); color: rgba(255,255,255,.55); font-size: 12px; line-height: 1.5; }
.es-form { display: grid; gap: 8px; margin-top: 6px; }
.es-form input:not([type=checkbox]):not([type=radio]), .es-form textarea { width: 100%; padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.04); color: #fff; font: inherit; font-size: 14.5px; }
.es-form input:focus, .es-form textarea:focus { outline: none; border-color: var(--accent-pink, #f39); }
.es-hp { position: absolute !important; left: -9999px !important; width: 1px !important; height: 1px !important; opacity: 0; }
.es-method { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.es-method label { cursor: pointer; }
.es-method input { position: absolute; opacity: 0; pointer-events: none; }
.es-method span { display: block; padding: 9px 0; border-radius: 10px; border: 1px solid rgba(255,255,255,.12); text-align: center; color: rgba(255,255,255,.75); font-size: 13.5px; }
.es-method input:checked + span { border-color: var(--accent-pink, #f39); color: #fff; background: rgba(255, 51, 153, .1); }
.es-method input:focus-visible + span { outline: 2px solid var(--accent-cyan, #00e5ff); }
.es-consent { display: grid; grid-template-columns: auto 1fr; gap: 8px; font-size: 12px; line-height: 1.45; color: rgba(255,255,255,.6); }
.es-consent a { color: var(--accent-cyan, #00e5ff); }
.es-consent input { width: 16px; height: 16px; margin: 1px 0 0; accent-color: var(--accent-pink, #f39); }
.es-send { margin-top: 4px; padding: 15px 18px; border: 0; border-radius: 14px; background: linear-gradient(135deg, var(--accent-pink, #f39), #8b5cf6 55%, var(--accent-cyan, #00e5ff)); color: #fff; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer; transition: filter .2s, transform .2s; }
.es-send:hover { filter: brightness(1.08); transform: translateY(-1px); }
.es-send:disabled { opacity: .6; cursor: progress; }
.es-err { margin: 0; color: #ff6b9a; font-size: 13px; }
.es-done { padding: 16px; border-radius: 14px; background: rgba(0, 255, 127, .07); border: 1px solid rgba(0, 255, 127, .25); }
.es-done b { color: #fff; }
.es-done p { margin: 6px 0 0; color: rgba(255,255,255,.7); font-size: 14px; line-height: 1.5; }
.es-done a { color: var(--accent-cyan, #00e5ff); }
.es-bar { display: none; }
@media (max-width: 1024px) {
  .es { grid-template-columns: 1fr; }
  .es-side { position: static; }
  .es-bar { position: fixed; left: 12px; right: 12px; bottom: 12px; z-index: 40; display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 12px 14px 12px 18px; border-radius: 16px; background: rgba(15, 12, 24, .92); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,.12); color: rgba(255,255,255,.8); font-size: 14px; box-shadow: 0 14px 40px rgba(0,0,0,.5); }
  .es-bar b { color: #fff; }
  .es-bar a { padding: 9px 14px; border-radius: 11px; background: linear-gradient(135deg, var(--accent-pink, #f39), var(--accent-cyan, #00e5ff)); color: #fff; font-weight: 700; text-decoration: none; }
  .es-page { padding-bottom: 110px; }
}
@media (max-width: 560px) {
  .es-page { padding-top: 100px; }
  .es-step, .es-sum { padding: 18px; border-radius: 18px; }
  .es-cards, .es-feats { grid-template-columns: 1fr; }
  .es-sum__total { font-size: 28px; }
}
`
