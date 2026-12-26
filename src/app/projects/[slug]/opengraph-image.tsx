import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { profile } from '@/content/profile'
import { findProject } from '@/content/projects'
import { socialImage, socialImageSize } from '@/lib/social-image'

const t = await getTranslations('projectPage')

export { generateStaticParams } from './page'
export const alt = t('socialAlt', { name: profile.name })
export const size = socialImageSize
export const contentType = 'image/png'

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const project = await findProject((await params).slug)
  if (!project) notFound()
  return socialImage({
    label: t('socialLabel', { name: profile.name }),
    title: project.title,
  })
}
