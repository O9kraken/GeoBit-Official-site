import type { Project } from '@/payload-types'

type ProjectIdentity = Pick<Project, 'slug' | 'client' | 'projectKind'>
type ProjectPlacement = ProjectIdentity & Pick<Project, 'id' | 'relatedServices'>
type Relation = number | { id: number }

export const FEATURED_CLIENT_CASE_SLUG = 'kofe-bu'
export const CAFE_LANDING_SLUG = 'dlya-kafe'

function relationId(relation?: Relation | null) {
  return typeof relation === 'number' ? relation : relation?.id
}

export function projectKind(project: ProjectIdentity) {
  if (project.projectKind) return project.projectKind
  const client = project.client?.trim()
  if (project.slug === 'noir-river' || project.slug === 'zero-stack' || /^собственный проект(?:\s|$)/iu.test(client || '')) return 'own'
  return client ? 'client' : 'other'
}

export function portfolioGroups<T extends ProjectIdentity>(projects: T[]) {
  const groups = { client: [] as T[], own: [] as T[], other: [] as T[] }
  for (const project of projects) {
    groups[projectKind(project)].push(project)
  }
  const featuredIndex = groups.client.findIndex((project) => project.slug === FEATURED_CLIENT_CASE_SLUG)
  if (featuredIndex > 0) groups.client.unshift(...groups.client.splice(featuredIndex, 1))
  return groups
}

export function clientCasesForServices<T extends ProjectPlacement>(projects: T[], serviceIds: number[]) {
  const ids = new Set<number | undefined>(serviceIds)
  return portfolioGroups(projects).client.filter((project) =>
    project.relatedServices?.some((relation) => ids.has(relationId(relation))),
  )
}

export function pickedClientCases<T extends ProjectPlacement>(projects: T[], picked: Relation[]) {
  const clients = new Map<number | undefined, T>(portfolioGroups(projects).client.map((project) => [project.id, project]))
  return Array.from(new Set(picked.map(relationId))).flatMap((id) => {
    const project = clients.get(id)
    return project ? [project] : []
  })
}

export function spotlightCase<T extends ProjectIdentity>(clientCases: T[]) {
  return clientCases.find((project) => project.slug === FEATURED_CLIENT_CASE_SLUG)
}
