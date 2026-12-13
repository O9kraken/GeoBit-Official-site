import type { Project } from '@/payload-types'
import { mediaUrl, paths } from '@/lib/util'

export function ServiceCaseList({ cases, title = 'Клиентские кейсы' }: { cases: Project[]; title?: string }) {
  if (!cases.length) return null

  return (
    <section className="svc-cases" aria-label={title}>
      <div className="svc-cases-head">
        <h2 className="section-title">{title}</h2>
      </div>
      <div className="svc-cases-grid">
        {cases.map((project) => {
          const cover = mediaUrl(project.cover, 'card') || mediaUrl(project.cover)
          return (
            <a key={project.id} href={paths.project(project.slug)} className="svc-case-card">
              <div className="svc-case-img">
                {cover && <img src={cover} alt={project.title} width={800} height={600} loading="lazy" decoding="async" />}
                <span className="svc-case-arrow" aria-hidden="true">
                  <i className="fas fa-arrow-right"></i>
                </span>
              </div>
              <div className="svc-case-body">
                {project.categoryLabel && <span className="svc-case-tag">{project.categoryLabel}</span>}
                <h3 className="svc-case-title">{project.title}</h3>
                {project.excerpt && <p className="svc-case-desc">{project.excerpt}</p>}
              </div>
            </a>
          )
        })}
      </div>
    </section>
  )
}
