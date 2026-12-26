import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { profile } from '@/content/profile'

export async function siteTitle() {
  const t = await getTranslations('profile')
  return `${profile.name} — ${t('position')}`
}

/** Title, description, address and social texts of one page. The social image comes from its route. */
export async function pageMetadata({
  title,
  description,
  path,
}: {
  /** Left out on the home page. */
  title?: string
  description: string
  path: `/${string}`
}): Promise<Metadata> {
  const t = await getTranslations('site')
  const fullTitle = title ? `${title} — ${profile.name}` : await siteTitle()
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: profile.name,
      locale: t('openGraphLocale'),
      type: title ? 'website' : 'profile',
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description },
  }
}
