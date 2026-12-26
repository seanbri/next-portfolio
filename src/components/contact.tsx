import { useTranslations } from 'next-intl'
import { profile } from '@/content/profile'
import { Mila } from './mila'
import { Section } from './section'
import { buttonStyles } from './ui/button-styles'
import { ExternalLink } from './ui/external-link'
import { Reveal } from './ui/reveal'
import { SectionHeading } from './ui/section-heading'

export function Contact() {
  const t = useTranslations('home.contact')
  return (
    <Section id="contact">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-12 pb-16">
        <div>
          <SectionHeading>{t('title')}</SectionHeading>
          <Reveal
            as="p"
            delay={0.1}
            className="text-paper/80 -mt-4 max-w-104 leading-relaxed text-balance"
          >
            {t('text')}
          </Reveal>
          <Reveal
            delay={0.2}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a href={`mailto:${profile.email}`} className={buttonStyles.solid}>
              {profile.email.toLowerCase()}
            </a>
            <ExternalLink
              href={profile.linkedin}
              className={buttonStyles.quiet}
            >
              LinkedIn
            </ExternalLink>
          </Reveal>
        </div>
        <Mila className="mx-auto md:mx-0" />
      </div>
    </Section>
  )
}
