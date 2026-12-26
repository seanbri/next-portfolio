import { cacheLife } from 'next/cache'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { profile } from '@/content/profile'
import { PauseMotionButton } from './pause-motion-button'
import { ExternalLink } from './ui/external-link'

const itemStyle =
  'inline-flex min-h-11 items-center transition-colors hover:text-paper'

export function Footer() {
  const t = useTranslations('site')
  return (
    <footer className="text-muted flex flex-wrap items-center justify-center gap-x-6 px-5 pb-6 text-[0.8125rem]">
      <span>
        © <CurrentYear /> {profile.name}
      </span>
      <ExternalLink href={profile.github} className={itemStyle}>
        GitHub
      </ExternalLink>
      <Link href="/privacy" className={itemStyle}>
        {t('privacy')}
      </Link>
      <PauseMotionButton className={itemStyle} />
    </footer>
  )
}

/** Rendered with the page and refreshed daily, so it is right without JavaScript and never hard-coded. */
async function CurrentYear() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}
