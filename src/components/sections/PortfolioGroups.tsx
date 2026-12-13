import type { ReactNode } from 'react'
import type { PortfolioCategory, Project } from '@/payload-types'
import { portfolioGroups } from '@/lib/project-cases'
import { PfCard } from './Cards'

const groupOrder = [
  { kind: 'client', id: 'client-cases', title: 'Клиентские кейсы' },
  { kind: 'own', id: 'own-projects', title: 'Собственные проекты' },
  { kind: 'other', id: 'other-projects', title: 'Другие работы' },
] as const

export function PortfolioGroups({ projects, categories = [], navigation }: {
  projects: Project[]
  categories?: PortfolioCategory[]
  navigation?: ReactNode
}) {
  const groups = portfolioGroups(projects)
  return (
    <>
      {navigation && <div className="container" style={{ paddingTop: 24 }}>{navigation}</div>}
      {projects.length === 0 && (
        <p className="section-padding" style={{ textAlign: 'center', color: 'var(--gray-2)' }}>Проекты в портфолио ещё не добавлены.</p>
      )}
      {groupOrder.map(({ kind, id, title }) => {
        const items = groups[kind]
        if (!items.length) return null
        return (
          <section key={id} id={id} className={kind === 'client' ? 'section-padding portfolio portfolio-page' : 'section-padding'} aria-labelledby={id + '-title'}>
            <div className="container">
              <div className="section-header" style={{ marginBottom: 28 }}>
                <h2 id={id + '-title'} className="section-title">{title}</h2>
              </div>
              {kind === 'client' && categories.length > 1 && (
                <div className="portfolio-filter" role="group" aria-label="Категории клиентских кейсов">
                  <button type="button" className="filter-btn active" data-filter="all" aria-pressed="true">Все кейсы</button>
                  {categories.map((category) => (
                    <button type="button" key={category.id} className="filter-btn" data-filter={category.slug} aria-pressed="false">{category.name}</button>
                  ))}
                </div>
              )}
              <div className="pf-grid">
                {items.map((project) => <PfCard key={project.id} p={project} />)}
              </div>
            </div>
          </section>
        )
      })}
    </>
  )
}
