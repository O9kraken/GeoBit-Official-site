import type { Metadata } from 'next'
import LegacyScripts from '@/components/LegacyScripts'
import { FaqSection } from '@/components/Common'
import { PortfolioGroups } from '@/components/sections/PortfolioGroups'
import { portfolioGroups } from '@/lib/project-cases'
import Cta from '@/components/sections/Cta'
import { PageHero, pageFaqs } from '@/components/sections/Pages'
import { getGlobal, getProjects, usedPortfolioCats } from '@/lib/payload'
import { buildMeta } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const g = await getGlobal<any>('portfolio-page')
  return buildMeta({ path: '/portfolio/', seo: g?.seo, title: 'Портфолио GeoBit' })
}

export default async function PortfolioPage() {
  const [g, projects] = await Promise.all([getGlobal<any>('portfolio-page'), getProjects()])
  const cats = await usedPortfolioCats(portfolioGroups(projects).client)
  const faqs = await pageFaqs(g?.faq)
  return (
    <main id="main" role="main">
      <PageHero
        crumbs={[{ label: 'Портфолио' }]}
        path="/portfolio/"
        tag={g?.tag || 'Наши проекты'}
        title={g?.title || '<span class="gradient-text">Наши </span>работы и проекты'}
        subtitle={g?.subtitle || 'Сайты, веб-приложения, логотипы и айдентика — с задачей, решением и результатом по каждому проекту'}
      />
      <PortfolioGroups projects={projects} categories={cats} />
      <FaqSection faqs={faqs} />
      <Cta />
      <LegacyScripts src={['/legacy/js/inline-cta-0.js']} />
    </main>
  )
}
