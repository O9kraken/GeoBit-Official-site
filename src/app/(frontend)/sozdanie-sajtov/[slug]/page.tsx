import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { IndustryLanding } from '@/components/sections/IndustryLanding'
import { LandingView } from '@/components/sections/Landing'
import { getIndustryContent } from '@/content/industry-pages'
import { cmsRedirect, findBySlug, getEstimatorConfig } from '@/lib/payload'
import { discountCommercialMeta, industryRateText } from '@/lib/site-rates'
import { docMeta } from '@/lib/seo'
import { LANDING_HUB, paths } from '@/lib/util'

type P = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params
  const [d, cfg] = await Promise.all([findBySlug('landings', decodeURIComponent(slug)), getEstimatorConfig()])
  if (!d) return {}
  const doc = d.kind === 'industry' && getIndustryContent(d.slug) && d.meta
    ? { ...d, meta: { ...d.meta, title: industryRateText(d.meta.title, cfg), description: industryRateText(d.meta.description, cfg) } }
    : discountCommercialMeta(d, cfg.discountPercent)
  return docMeta(doc, paths.landing(d.slug))
}

export default async function LandingPage({ params }: P) {
  const { slug } = await params
  const s = decodeURIComponent(slug)
  if (s === LANDING_HUB) permanentRedirect(paths.landing(LANDING_HUB))
  const d = await findBySlug('landings', s)
  if (!d) {
    const to = await cmsRedirect(`/sozdanie-sajtov/${slug}/`)
    if (to) permanentRedirect(to)
    notFound()
  }
  const story = d.kind === 'industry' ? getIndustryContent(s) : undefined
  return story ? <IndustryLanding doc={d} story={story} /> : <LandingView doc={d} />
}
