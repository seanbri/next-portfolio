import { useTranslations } from 'next-intl'
import { type KeyboardEvent, useId } from 'react'
import { MAX_QUESTION_CHARS } from '@/lib/twin/limits'
import { SectionLink } from '../section-link'

/** The text field with its button, which sends a question or stops the running answer. */
export function Composer({
  inputRef,
  draft,
  onDraftChange,
  busy,
  onSend,
  onStop,
  onLeave,
}: {
  inputRef: React.RefObject<HTMLTextAreaElement | null>
  draft: string
  onDraftChange: (draft: string) => void
  busy: boolean
  onSend: () => void
  onStop: () => void
  onLeave: () => void
}) {
  const t = useTranslations('twin.composer')
  const inputId = useId()

  function sendOnEnter(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key !== 'Enter' ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return
    event.preventDefault()
    onSend()
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSend()
      }}
      className="px-4 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-5 md:pb-5"
    >
      <div className="focus-within:outline-accent flex items-end gap-2 rounded-[22px] border border-white/45 bg-white/4 p-1.5 pl-4 transition-colors focus-within:outline-2 focus-within:outline-offset-2">
        <label htmlFor={inputId} className="sr-only">
          {t('label')}
        </label>
        <textarea
          id={inputId}
          ref={inputRef}
          rows={1}
          value={draft}
          maxLength={MAX_QUESTION_CHARS}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={sendOnEnter}
          placeholder={t('placeholder')}
          className="placeholder:text-faint field-sizing-content max-h-40 min-w-0 flex-1 resize-none bg-transparent py-2 text-base leading-relaxed outline-none md:text-[0.9375rem]"
        />
        {/* One button that changes its job, so the focus stays when an answer starts or ends. */}
        <button
          type={busy ? 'button' : 'submit'}
          onClick={busy ? onStop : undefined}
          aria-label={t(busy ? 'stop' : 'send')}
          aria-disabled={!busy && !draft.trim()}
          className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-[background-color,opacity] duration-300 aria-disabled:opacity-30 pointer-coarse:size-11 ${busy ? 'text-paper bg-white/15 hover:bg-white/25' : 'text-ink bg-white/92 hover:bg-white'}`}
        >
          {busy ? (
            <span className="size-2.5 rounded-[3px] bg-current" />
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path
                d="M7 12V2M7 2L2.5 6.5M7 2l4.5 4.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          )}
        </button>
      </div>
      <p className="text-muted mt-2.5 text-center text-[0.6875rem] leading-relaxed">
        {t.rich('disclaimer', {
          link: (children) => (
            <SectionLink
              section="contact"
              onNavigate={onLeave}
              className="hover:text-paper underline decoration-white/30 underline-offset-2"
            >
              {children}
            </SectionLink>
          ),
        })}
      </p>
    </form>
  )
}
