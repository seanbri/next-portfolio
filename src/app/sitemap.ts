import type { MetadataRoute } from 'next'
import { profile } from '@/content/profile'
import { getProjects } from '@/content/projects'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects()
  return ['', ...projects.map(({ slug }) => `/projects/${slug}`)].map(
    (path) => ({ url: `${profile.url}${path}` }),
  )
}
