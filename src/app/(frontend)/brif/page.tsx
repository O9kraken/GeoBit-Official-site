import type { Metadata } from 'next'
import { buildMeta } from '@/lib/seo'
import { Brief } from '@/components/Brief'

export async function generateMetadata(): Promise<Metadata> {
  return buildMeta({
    path: '/brif/',
    title: 'Бриф на разработку сайта — техническое задание за 10 минут | GeoBit',
    pageTitle: 'Бриф на разработку сайта',
    description: 'Ответьте на вопросы о бизнесе, целях, структуре и дизайне — из ответов автоматически соберётся техническое задание на сайт.',
  })
}

export default async function BriefPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams
  const one = (v: any) => (Array.isArray(v) ? v[0] : v) as string | undefined
  const ref = one(sp.ref)
  const type = one(sp.type)
  return (
    <main id="main" role="main" className="bf-page">
      <style>{CSS}</style>
      <div className="container">
        <header className="bf-head">
          <span className="section-tag">Бриф</span>
          <h1 className="section-title">Техническое задание за 10 минут</h1>
          <p className="section-desc">Ответьте на вопросы о бизнесе и сайте — из ответов автоматически соберётся ТЗ. Можно пропускать то, в чём не уверены: обсудим на созвоне. Ответы сохраняются в браузере, можно вернуться позже.</p>
        </header>
        <Brief refId={ref && /^\d+\.[A-Za-z0-9_-]{16}$/.test(ref) ? ref : undefined} initialType={type && /^(landing|vizitka|corp|shop)$/.test(type) ? type : undefined} />
      </div>
    </main>
  )
}

const CSS = `
.bf-page { padding: 130px 0 90px; }
.bf-head { max-width: 760px; margin: 0 0 30px; }
.bf-head .section-title { margin: 10px 0 12px; }
.bf-head .section-desc { margin: 0; max-width: 700px; }
.bf { max-width: 900px; scroll-margin-top: 100px; }
.bf-steps { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 12px; padding: 0; list-style: none; }
.bf-steps button { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px 6px 6px; border-radius: 99px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.02); color: rgba(255,255,255,.55); font: inherit; font-size: 13px; cursor: pointer; }
.bf-steps button:disabled { cursor: default; }
.bf-steps b { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: rgba(255,255,255,.08); color: #fff; font-size: 12px; }
.bf-steps .is-on button { color: #fff; border-color: rgba(255, 51, 153, .6); }
.bf-steps .is-on b, .bf-steps .is-done b { background: linear-gradient(135deg, var(--accent-pink, #f39), var(--accent-cyan, #00e5ff)); }
.bf-progress { height: 4px; margin: 0 0 22px; border-radius: 4px; background: rgba(255,255,255,.08); overflow: hidden; }
.bf-progress span { display: block; height: 100%; background: linear-gradient(90deg, var(--accent-pink, #f39), var(--accent-cyan, #00e5ff)); transition: width .3s; }
.bf-note { margin: 0 0 14px; padding: 10px 14px; border-radius: 12px; background: rgba(0, 229, 255, .07); color: rgba(255,255,255,.75); font-size: 14px; }
.bf-card { padding: 28px; border-radius: 22px; background: var(--glass-card, #100e1a9e); border: 1px solid rgba(255,255,255,.08); }
.bf-card h2 { margin: 0 0 6px; font-family: var(--font-disp, Unbounded, sans-serif); font-size: 22px; color: #fff; }
.bf-lead { margin: 0 0 22px; color: rgba(255,255,255,.6); font-size: 15px; }
.bf-qs { display: grid; gap: 20px; }
.bf-q { display: grid; gap: 8px; margin: 0; padding: 0; border: 0; min-width: 0; }
.bf-q legend, .bf-label { padding: 0; margin-bottom: 8px; color: #fff; font-weight: 600; font-size: 15px; }
.bf-q legend + .bf-hint { margin-top: -6px; }
.bf-q i { color: var(--accent-pink, #f39); font-style: normal; }
.bf-hint { margin: 0; color: rgba(255,255,255,.5); font-size: 13px; }
.bf-input { width: 100%; padding: 13px 15px; border-radius: 12px; border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.04); color: #fff; font: inherit; font-size: 15px; }
.bf-input:focus { outline: none; border-color: var(--accent-pink, #f39); }
textarea.bf-input { resize: vertical; min-height: 84px; }
.bf-opts { display: flex; flex-wrap: wrap; gap: 8px; }
.bf-opts--cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
.bf-opt { display: grid; gap: 4px; padding: 11px 15px; border-radius: 14px; border: 1px solid rgba(255,255,255,.12); background: rgba(255,255,255,.03); color: rgba(255,255,255,.85); text-align: left; font: inherit; font-size: 14px; cursor: pointer; transition: border-color .2s, background .2s; }
.bf-opt:hover { border-color: rgba(255,255,255,.3); }
.bf-opt b { font-weight: 600; }
.bf-opt small { color: rgba(255,255,255,.5); font-size: 12.5px; }
.bf-opt.is-on { border-color: rgba(255, 51, 153, .7); background: rgba(255, 51, 153, .1); color: #fff; }
.bf-consent { display: grid; grid-template-columns: auto 1fr; gap: 10px; color: rgba(255,255,255,.6); font-size: 13px; line-height: 1.5; }
.bf-consent input { width: 18px; height: 18px; margin: 1px 0 0; accent-color: var(--accent-pink, #f39); }
.bf-consent a { color: var(--accent-cyan, #00e5ff); }
.bf-hp { position: absolute !important; left: -9999px !important; opacity: 0; }
.bf-err { margin: 14px 0 0; color: #ff6b9a; }
.bf-nav { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 18px; }
.bf-need { color: rgba(255,255,255,.5); font-size: 13px; }
.bf-back { padding: 13px 18px; border-radius: 14px; border: 1px solid rgba(255,255,255,.15); background: none; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
.bf-next { display: inline-block; padding: 14px 24px; border: 0; border-radius: 14px; background: linear-gradient(135deg, var(--accent-pink, #f39), #8b5cf6 55%, var(--accent-cyan, #00e5ff)); color: #fff; font: inherit; font-size: 15px; font-weight: 700; text-decoration: none; cursor: pointer; }
.bf-next:disabled { opacity: .5; cursor: not-allowed; }
.bf-done { padding: 34px; border-radius: 22px; background: rgba(0, 255, 127, .05); border: 1px solid rgba(0, 255, 127, .25); }
.bf-done h2 { margin: 0 0 10px; color: #fff; font-family: var(--font-disp, Unbounded, sans-serif); }
.bf-done p { margin: 0 0 20px; color: rgba(255,255,255,.75); line-height: 1.6; }
@media (max-width: 640px) {
  .bf-page { padding-top: 100px; }
  .bf-card { padding: 20px; border-radius: 18px; }
  .bf-steps span { display: none; }
  .bf-steps .is-on span { display: inline; }
  .bf-nav .bf-next { flex: 1; text-align: center; }
}
`
