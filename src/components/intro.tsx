import Image from 'next/image'
import { useTranslations } from 'next-intl'
import type { CSSProperties } from 'react'
import photo from '@/assets/photos/sebastian-and-mila-walk.webp'
import { profile } from '@/content/profile'
import { SectionLink } from './section-link'
import { TwinButton } from './twin/twin-button'
import { buttonStyles } from './ui/button-styles'
import { Glass } from './ui/glass'

/** The start of the home page: who Sebastian is, in a few sentences, next to a photo. */
export function Intro() {
  const t = useTranslations('home.intro')
  const tTwin = useTranslations('twin')
  return (
    <section
      id="top"
      tabIndex={-1}
      className="mx-auto grid w-full max-w-3xl items-center gap-x-10 gap-y-12 px-5 pt-32 pb-12 md:grid-cols-[1fr_20rem] md:pt-40"
    >
      {/* The greeting introduces Sebastian to readers; this is for screen readers and search engines. */}
      <h1 className="sr-only">{profile.name}</h1>
      <div>
        <div className="enter-text text-muted space-y-4 text-[1.0625rem] leading-[1.65] tracking-[-0.005em] text-pretty">
          <p>
            {t.rich('greeting', {
              name: (children) => (
                <strong className="text-paper font-medium">{children}</strong>
              ),
            })}
          </p>
          <p>
            {t.rich('background', {
              german: (children) => <span lang="de">{children}</span>,
            })}
          </p>
        </div>
        <div
          className="enter mt-8 flex flex-wrap items-center gap-3"
          style={{ '--enter-delay': '0.1s' } as CSSProperties}
        >
          <Glass
            as={SectionLink}
            interactive
            section="contact"
            className={buttonStyles.glass}
          >
            {t('contact')}
          </Glass>
          <TwinButton className={buttonStyles.quiet}>
            {tTwin('open')}
          </TwinButton>
        </div>
      </div>
      <Image
        src={photo}
        alt={t('photo')}
        preload
        fetchPriority="high"
        quality={90}
        // Asks for more than the 20rem it fills on desktop: faces are small in it and need the detail.
        sizes="(min-width: 48rem) 32rem, calc(100vw - 2.5rem)"
        className="enter-text aspect-4/5 w-full rounded-3xl object-cover"
      />
    </section>
  )
}
