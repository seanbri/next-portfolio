import { aquaplane } from './aquaplane'
import { creartion } from './creartion'
import { foodpool } from './foodpool'
import { trDashboard } from './tr-dashboard'
import type { Project } from './types'

/** The order here is the order on the site. */
export const getProjects = (): Promise<Project[]> =>
  Promise.all([trDashboard(), aquaplane(), creartion(), foodpool()])

export const findProject = async (slug: string) =>
  (await getProjects()).find((project) => project.slug === slug)

/** The project to read next: the last one leads back to the first. */
export async function projectAfter(slug: string): Promise<Project | undefined> {
  const projects = await getProjects()
  const index = projects.findIndex((project) => project.slug === slug)
  const next = projects[(index + 1) % projects.length]
  return next.slug === slug ? undefined : next
}

export type { Project, ProjectBlock, ProjectScreen } from './types'
