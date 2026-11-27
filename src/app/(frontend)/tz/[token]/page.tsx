import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { payload as getPayload } from '@/lib/payload'
import { parseTz } from '@/lib/brief'
import { PrintButton } from '../../dogovor/[token]/PrintButton'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Техническое задание | GeoBit', robots: { index: false, follow: false, nocache: true } }

export default async function TzPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!/^[a-f0-9]{32}$/.test(token)) notFound()
  const p = await getPayload()
  const r = await p.find({ collection: 'briefs' as any, where: { token: { equals: token } }, limit: 1, depth: 0, overrideAccess: true })
  const b: any = r.docs[0]
  if (!b) notFound()
  const d = parseTz(b.tzText || '')
  return (
    <main id="main" role="main" className="dg">
      <style>{CSS}</style>
      <div className="dg-bar">
        <span>{d.title}</span>
        <span className="dg-bar__btns">
          <a className="dg-btn dg-btn--accent" href={`/api/briefs/doc/${token}/docx/`} download>
            Скачать Word
          </a>
          <PrintButton />
        </span>
      </div>
      <article className="dg-doc">
        <h1>{d.title}</h1>
        {d.meta.map((m) => (
          <p key={m} className="dg-sub">
            {m}
          </p>
        ))}
        {d.sections.map((s) => (
          <section key={s.no}>
            <h2>
              {s.no}. {s.title}
            </h2>
            {s.items.map((it, i) => {
              const m = it.text.match(/^([^:]{2,60}):\s+(.+)$/)
              return (
                <p key={i} className="dg-p">
                  {it.no && <b>{it.no}. </b>}
                  {m ? (
                    <>
                      <b>{m[1]}:</b> {m[2]}
                    </>
                  ) : (
                    it.text
                  )}
                </p>
              )
            })}
          </section>
        ))}
        {d.tail.map((l) => (
          <p key={l} className="dg-tail">
            {l}
          </p>
        ))}
      </article>
    </main>
  )
}

const CSS = `
.dg { padding: 110px 16px 80px; }
.dg-bar { position: sticky; top: 76px; z-index: 5; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; max-width: 860px; margin: 0 auto 16px; padding: 10px 14px; border-radius: 14px; background: rgba(20,20,28,.85); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,.08); color: #ddd; font-size: 14px; }
.dg-bar__btns { display: flex; gap: 8px; }
.dg-btn { display: inline-flex; align-items: center; padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,.18); background: transparent; color: #fff; font: inherit; font-size: 14px; font-weight: 600; text-decoration: none; cursor: pointer; }
.dg-btn--accent { border: 0; background: linear-gradient(135deg, #7c3aed, #4f46e5); }
.dg-doc { max-width: 860px; margin: 0 auto; padding: 60px 70px; background: #fff; color: #111; border-radius: 6px; box-shadow: 0 20px 60px rgba(0,0,0,.35); font-family: 'Times New Roman', Times, serif; font-size: 16px; line-height: 1.5; }
.dg-doc h1 { margin: 0 0 6px; text-align: center; font-size: 20px; text-transform: uppercase; color: #111; }
.dg-sub { margin: 0; text-align: center; color: #333; }
.dg-doc h2 { margin: 24px 0 8px; font-size: 16px; color: #111; break-after: avoid; }
.dg-p { margin: 0 0 6px; text-align: justify; }
.dg-tail { margin: 18px 0 0; font-style: italic; }
@media (max-width: 720px) { .dg-doc { padding: 28px 18px; font-size: 15px; } }
@media print {
  @page { size: A4; margin: 20mm 15mm 18mm 20mm; }
  body * { visibility: hidden; }
  .dg-doc, .dg-doc * { visibility: visible; }
  .dg { padding: 0; }
  .dg-doc { position: absolute; left: 0; top: 0; width: 100%; max-width: none; margin: 0; padding: 0; box-shadow: none; font-size: 12pt; }
}
`
