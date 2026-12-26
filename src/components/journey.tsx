import { getTranslations } from 'next-intl/server'
import { getJourney } from '@/content/career'
import { Section } from './section'
import { PlaceHistory } from './ui/place-history'
import { Reveal } from './ui/reveal'
import { SectionHeading } from './ui/section-heading'

export async function Journey() {
  const t = await getTranslations('home')
  const journey = await getJourney()
  return (
    <Section id="journey">
      <SectionHeading>{t('journey')}</SectionHeading>
      <ol className="space-y-12">
        {journey.map((place) => (
          <Reveal as="li" key={place.name}>
            <PlaceHistory place={place} />
          </Reveal>
        ))}
      </ol>
    </Section>
  )
}
