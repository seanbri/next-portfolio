import { useTranslations } from 'next-intl'
import { openingQuestions } from '@/lib/twin/questions'

/** Greets the visitor while the conversation is empty. */
export function Welcome({
  onChoose,
}: {
  /** Missing while the visitor can't ask anything yet; the suggestions then wait too. */
  onChoose?: (question: string) => void
}) {
  const t = useTranslations('twin')
  const suggestions = openingQuestions.map((name) => t(`questions.${name}`))
  return (
    <div className="flex min-h-full flex-col justify-end">
      <h3 className="text-[1.25rem] leading-snug font-medium tracking-[-0.02em]">
        {t('welcome.title')}
      </h3>
      <p className="text-muted mt-2 max-w-[40ch] text-[0.9375rem] leading-relaxed">
        {t('welcome.text')}
      </p>
      {onChoose && (
        <ul className="mt-6 border-t border-white/[0.07]">
          {suggestions.map((suggestion) => (
            <li key={suggestion} className="border-b border-white/[0.07]">
              <button
                type="button"
                onClick={() => onChoose(suggestion)}
                className="group text-paper/80 hover:text-paper flex min-h-12 w-full items-center justify-between gap-4 text-left text-[0.9375rem] transition-colors focus-visible:-outline-offset-2"
              >
                {suggestion}
                <span
                  aria-hidden
                  className="text-faint group-hover:text-paper transition-[color,transform] duration-300 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
