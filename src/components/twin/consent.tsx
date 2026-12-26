import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { buttonStyles } from '../ui/button-styles'

/** Asks before anything a visitor writes leaves the site. `onLeave` runs when the link is followed. */
export function Consent({
  onAgree,
  onLeave,
}: {
  onAgree: () => void
  onLeave: () => void
}) {
  const t = useTranslations('twin.consent')
  return (
    <div className="border-t border-white/[0.07] px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <h3 className="text-[0.9375rem] font-medium">{t('title')}</h3>
      <p className="text-paper/75 mt-1.5 text-sm leading-relaxed">
        {t.rich('text', {
          link: (children) => (
            <Link
              href="/privacy#ai-twin"
              onNavigate={onLeave}
              className="text-paper underline decoration-white/30 underline-offset-2 hover:decoration-white"
            >
              {children}
            </Link>
          ),
        })}
      </p>
      <button
        type="button"
        onClick={onAgree}
        className={`mt-4 w-full ${buttonStyles.solid}`}
      >
        {t('agree')}
      </button>
    </div>
  )
}
