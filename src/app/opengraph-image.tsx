import { getTranslations } from 'next-intl/server'
import { profile } from '@/content/profile'
import { siteTitle } from '@/lib/metadata'
import { socialImage, socialImageSize } from '@/lib/social-image'

export const alt = await siteTitle()
export const size = socialImageSize
export const contentType = 'image/png'

export default async function Image() {
  const t = await getTranslations()
  return socialImage({
    label: t('site.socialLabel', {
      position: t('profile.position'),
      company: profile.company,
    }),
    title: profile.name,
  })
}
