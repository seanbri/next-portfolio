import { useTranslations } from 'next-intl'
import type { ComponentPropsWithoutRef } from 'react'

/** A link to another site. Opens a new tab and says so. */
export function ExternalLink({
  children,
  ...rest
}: ComponentPropsWithoutRef<'a'>) {
  const t = useTranslations('ui')
  return (
    <a target="_blank" rel="noreferrer" {...rest}>
      <span>
        {children} <span aria-hidden>↗</span>
        <span className="sr-only">{t('newTab')}</span>
      </span>
    </a>
  )
}
