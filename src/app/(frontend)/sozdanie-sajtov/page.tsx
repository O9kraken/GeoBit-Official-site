import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LandingView } from '@/components/sections/Landing'
import { findBySlug, getEstimatorConfig } from '@/lib/payload'
import { rubles } from '@/lib/estimator'
import { discountCommercialMeta, siteRate } from '@/lib/site-rates'
import { docMeta } from '@/lib/seo'
import { LANDING_HUB, paths } from '@/lib/util'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const [d, cfg] = await Promise.all([findBySlug('landings', LANDING_HUB), getEstimatorConfig()])
  if (!d) return {}
  const doc = discountCommercialMeta(d, cfg.discountPercent)
  const landing = siteRate(cfg, 'landing-page')
  const price = landing ? rubles(landing.price) : undefined
  const saved = doc.meta?.description?.trim()
  const description = !saved || saved === 'Цены и сроки разработки сайтов в Крыму. Сравните лендинг, сайт-визитку, корпоративный сайт и интернет-магазин. Рассчитайте стоимость и посмотрите клиентские кейсы.'
    ? `Сколько стоит создание сайта в Крыму? ${price ? `Лендинг от ${price}. ` : ''}Сравните цены и сроки для четырёх форматов, изучите примеры смет и рассчитайте свой проект.`
    : saved
  return docMeta({
    ...doc,
    price,
    meta: { ...doc.meta, title: doc.meta?.title || 'Создание сайтов в Крыму под ключ — цены и сроки | GeoBit', description },
  }, paths.landing(LANDING_HUB))
}

/** «Создание сайтов в Крыму» — общая страница региона со ссылками на города и отрасли */
export default async function LandingHub() {
  const d = await findBySlug('landings', LANDING_HUB)
  if (!d) notFound()
  return <LandingView doc={d} />
}
