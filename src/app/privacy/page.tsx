import type { Metadata } from 'next'
import { useTranslations } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'
import { ExternalLink } from '@/components/ui/external-link'
import { titleStyle } from '@/components/ui/section-heading'
import { profile } from '@/content/profile'
import { pageMetadata } from '@/lib/metadata'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('privacy')
  return {
    ...(await pageMetadata({
      title: t('title'),
      description: t('description', { name: profile.name }),
      path: '/privacy',
    })),
    robots: { index: false },
  }
}

/** Describes what the site really does. Change it together with hosting, analytics or the twin. */
export default function PrivacyPage() {
  const t = useTranslations('privacy')
  const email = () => (
    <a href={`mailto:${profile.email}`}>{profile.email.toLowerCase()}</a>
  )
  const linkTo = (href: string) =>
    function PolicyLink(children: ReactNode) {
      return <ExternalLink href={href}>{children}</ExternalLink>
    }

  return (
    // The text below stays plain; its look is set here once.
    <article className="text-paper/80 [&_a]:text-paper [&_h2]:text-paper mx-auto w-full max-w-2xl px-5 pt-36 pb-24 leading-relaxed md:pt-44 [&_:is(p,ul)+p]:mt-3 [&_a]:underline [&_a]:decoration-white/30 [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:mb-2 [&_h2]:font-medium [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
      <h1 className={`text-paper mb-8 ${titleStyle}`}>{t('title')}</h1>
      <p>{t('intro')}</p>

      <h2>{t('responsible.title')}</h2>
      <p>{t.rich('responsible.text', { name: profile.name, email })}</p>

      <h2>{t('visit.title')}</h2>
      <p>
        {t.rich('visit.text', {
          link: linkTo('https://vercel.com/legal/privacy-notice'),
        })}
      </p>

      <h2>{t('statistics.title')}</h2>
      <p>{t('statistics.text')}</p>

      <h2 id="ai-twin">{t('twin.title')}</h2>
      <p>{t('twin.text')}</p>
      <ul>
        <li>{t('twin.providers')}</li>
        <li>{t('twin.conversations')}</li>
        <li>{t('twin.ipAddress')}</li>
        <li>{t('twin.confidential')}</li>
      </ul>
      <p>
        {t.rich('twin.legalBasis', {
          link: linkTo('https://openrouter.ai/privacy'),
        })}
      </p>

      <h2>{t('device.title')}</h2>
      <p>{t('device.text')}</p>

      <h2>{t('email.title')}</h2>
      <p>{t('email.text')}</p>

      <h2>{t('rights.title')}</h2>
      <p>{t.rich('rights.text', { email })}</p>

      <p className="text-muted mt-10 text-sm">{t('lastChanged')}</p>
    </article>
  )
}
