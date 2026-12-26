'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { AnimatePresence } from 'motion/react'
import { div as MotionDiv } from 'motion/react-m'
import { useTranslations } from 'next-intl'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { EASE_OUT } from '@/lib/motion'
import { MAX_HISTORY } from '@/lib/twin/limits'
import type { TwinMessage } from '@/lib/twin/types'
import { Monogram } from '../ui/monogram'
import { Composer } from './composer'
import { Consent } from './consent'
import {
  Answer,
  FollowUps,
  hasReply,
  Question,
  textOf,
  Thinking,
} from './message'
import { Welcome } from './welcome'

const transport = new DefaultChatTransport<TwinMessage>({
  api: '/api/chat',
  // The route reads no further back, and long conversations would exceed its size limit.
  prepareSendMessagesRequest: ({ messages }) => ({
    body: { messages: messages.slice(-MAX_HISTORY) },
  }),
})

type TwinPanelProps = { open: boolean; onClose: () => void }

/** The conversation with the twin. Must stay mounted while closed, because it holds the messages. */
export function TwinPanel({ open, onClose }: TwinPanelProps) {
  const chat = useChat<TwinMessage>({ transport })
  const [draft, setDraft] = useState('')
  // Kept in memory only, so a reload asks again. The privacy notice says so.
  const [agreed, setAgreed] = useState(false)

  return (
    <AnimatePresence>
      {open && (
        <Dialog
          key="dialog"
          chat={chat}
          draft={draft}
          onDraftChange={setDraft}
          agreed={agreed}
          onAgree={() => setAgreed(true)}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  )
}

function Dialog({
  chat,
  draft,
  onDraftChange,
  agreed,
  onAgree,
  onClose,
}: {
  chat: ReturnType<typeof useChat<TwinMessage>>
  draft: string
  onDraftChange: (draft: string) => void
  agreed: boolean
  onAgree: () => void
  onClose: () => void
}) {
  const t = useTranslations('twin')
  const { messages, status, error } = chat
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const busy = status === 'submitted' || status === 'streaming'
  const lastQuestion = messages.findLastIndex(({ role }) => role === 'user')
  const { scrollRef, turnRef } = useTurnInView(messages[lastQuestion]?.id)
  const last = messages.at(-1)
  const answer = last?.role === 'assistant' ? last : undefined
  const thinking = busy && !(answer && textOf(answer))

  // Before the visitor agrees there is no input. The focus must not start on the button then, or a
  // second Enter would agree unread.
  useEffect(() => {
    const target = agreed ? inputRef.current : dialogRef.current
    target?.focus({ preventScroll: true })
  }, [agreed])

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing) onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  function send(question: string) {
    const text = question.trim()
    if (!text || busy) return
    onDraftChange('')
    void chat.sendMessage({ text })
    // A suggestion disappears once it is chosen; the focus must not go with it.
    inputRef.current?.focus({ preventScroll: true })
  }

  const renderMessage = (message: TwinMessage) =>
    message.role === 'user' ? (
      <Question key={message.id} message={message} />
    ) : (
      <Answer
        key={message.id}
        message={message}
        earlier={messages.slice(0, messages.indexOf(message))}
        streaming={busy && message === last}
        onLeave={onClose}
      />
    )

  function startOver() {
    void chat.stop()
    chat.clearError()
    chat.setMessages([])
    inputRef.current?.focus()
  }

  return (
    <div>
      <MotionDiv
        aria-hidden
        onClick={onClose}
        className="fixed inset-0 z-70 bg-black/45 backdrop-blur-[3px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      />
      <MotionDiv
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="bg-ink md:bg-panel fixed inset-0 z-80 flex flex-col overflow-hidden md:inset-y-4 md:right-4 md:left-auto md:w-125 md:rounded-[28px] md:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08),0_40px_100px_-30px_rgb(0_0_0/0.9)]"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.3 } }}
        transition={{ duration: 0.55, ease: EASE_OUT }}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-5 py-4">
          <Monogram />
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="text-[0.9375rem] leading-tight font-medium tracking-[-0.01em]"
            >
              {t('title')}
            </h2>
            <p className="text-muted text-xs">{t('subtitle')}</p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={startOver}
              className="text-paper/75 hover:text-paper min-h-8 rounded-full px-3 text-xs transition-colors hover:bg-white/6 pointer-coarse:min-h-11"
            >
              {t('newChat')}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="text-paper/75 hover:text-paper flex size-8 items-center justify-center rounded-full transition-colors hover:bg-white/6 pointer-coarse:size-11"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
              <path
                d="M2 2l10 10M12 2L2 12"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <p role="status" className="sr-only">
          {busy
            ? t('thinking')
            : answer && hasReply(answer) && !error
              ? t('replied')
              : ''}
        </p>

        <div
          ref={scrollRef}
          // Focusable, so that the keyboard can scroll it.
          tabIndex={0}
          role="region"
          aria-label={t('conversation')}
          className="twin-scroll @container-size flex-1 overflow-y-auto overscroll-contain px-5 py-6 focus-visible:outline-offset-[-3px]"
        >
          {messages.length === 0 ? (
            <Welcome onChoose={agreed ? send : undefined} />
          ) : (
            <div className="space-y-8">
              {messages.slice(0, lastQuestion).map(renderMessage)}
              {/* As tall as the visible area, so that the question can move to its top. */}
              <div ref={turnRef} className="min-h-[100cqh] space-y-6">
                {messages.slice(lastQuestion).map(renderMessage)}
                {thinking && <Thinking />}
                {answer && !busy && !error && (
                  <FollowUps message={answer} onChoose={send} />
                )}
                {error && (
                  <div
                    role="alert"
                    className="rounded-2xl bg-white/[0.035] px-4 py-3 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]"
                  >
                    <p className="text-paper/85 text-sm">
                      {refusalText(error) ?? t('errors.general')}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        chat.clearError()
                        void chat.regenerate()
                        inputRef.current?.focus()
                      }}
                      className="text-muted hover:text-paper mt-1 min-h-6 text-[0.8125rem] underline underline-offset-4 transition-colors pointer-coarse:min-h-11"
                    >
                      {t('tryAgain')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {agreed ? (
          <Composer
            inputRef={inputRef}
            draft={draft}
            onDraftChange={onDraftChange}
            busy={busy}
            onSend={() => send(draft)}
            onStop={() => void chat.stop()}
            onLeave={onClose}
          />
        ) : (
          <Consent onAgree={onAgree} onLeave={onClose} />
        )}
      </MotionDiv>
    </div>
  )
}

/**
 * Moves each new question to the top of the scroll area and leaves the position alone while the
 * answer grows below it, so that the visitor can read from the beginning.
 */
function useTurnInView(questionId?: string) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const turnRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const area = scrollRef.current
    const turn = turnRef.current
    if (!area || !turn) return
    const padding = parseFloat(getComputedStyle(area).paddingTop)
    const distance =
      turn.getBoundingClientRect().top - area.getBoundingClientRect().top
    area.scrollTop += distance - padding
  }, [questionId])

  return { scrollRef, turnRef }
}

/** The route refuses with `{ error }`, written for visitors. Undefined for any other error. */
function refusalText({ message }: Error) {
  try {
    return (JSON.parse(message) as { error?: string }).error
  } catch {
    // Not from the route, for example a lost connection.
    return undefined
  }
}
