import type { Metadata } from 'next'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import { SectionLink } from '@/components/section-link'
import { buttonStyles } from '@/components/ui/button-styles'
import { titleStyle } from '@/components/ui/section-heading'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('notFound')
  return { title: t('title') }
}

export default function NotFound() {
  const t = useTranslations('notFound')
  return (
    <div className="flex min-h-[80svh] flex-col items-center justify-center px-5 pt-24 text-center">
      <h1 className={titleStyle}>{t('title')}</h1>
      <p className="text-paper/80 mt-4">{t('text')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonStyles.solid}>
          {t('home')}
        </Link>
        <SectionLink section="projects" className={buttonStyles.quiet}>
          {t('projects')}
        </SectionLink>
      </div>
    </div>
  )
}
