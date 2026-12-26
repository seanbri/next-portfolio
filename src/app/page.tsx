import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { Contact } from '@/components/contact'
import { Intro } from '@/components/intro'
import { Journey } from '@/components/journey'
import { JsonLd } from '@/components/json-ld'
import { ProjectList } from '@/components/projects/project-list'
import { getEducation } from '@/content/career'
import { profile } from '@/content/profile'
import { pageMetadata } from '@/lib/metadata'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('site')
  return pageMetadata({
    description: t('description', {
      name: profile.name,
      company: profile.company,
    }),
    path: '/',
  })
}

export default async function Home() {
  const t = await getTranslations('profile')
  const { school } = await getEducation()
  return (
    <>
      <JsonLd
        data={{
          '@type': 'Person',
          name: profile.name,
          jobTitle: t('position'),
          worksFor: { '@type': 'Organization', name: profile.company },
          alumniOf: {
            '@type': 'CollegeOrUniversity',
            name: school,
          },
          url: profile.url,
          sameAs: [profile.linkedin, profile.github],
        }}
      />
      <Intro />
      <Journey />
      <ProjectList />
      <Contact />
    </>
  )
}
