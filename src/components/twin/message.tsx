import { isStaticToolUIPart } from 'ai'
import { div as MotionDiv } from 'motion/react-m'
import { useTranslations } from 'next-intl'
import { EASE_OUT } from '@/lib/motion'
import type { TwinMessage } from '@/lib/twin/types'
import { TwinCard } from './cards'
import { Markdown } from './markdown'

export function Question({ message }: { message: TwinMessage }) {
  const t = useTranslations('twin')
  return (
    <MotionDiv
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className="flex justify-end"
    >
      <p className="max-w-[85%] rounded-[20px] rounded-br-md bg-white/8 px-4 py-2.5 text-[0.9375rem] leading-relaxed wrap-break-word whitespace-pre-wrap shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]">
        <span className="sr-only">{t('you')} </span>
        {textOf(message)}
      </p>
    </MotionDiv>
  )
}

/**
 * The text first, then its cards. The model asks for the cards before it writes, so they wait until
 * the text is complete: nothing moves while the visitor reads.
 */
export function Answer({
  message,
  earlier,
  streaming,
  onLeave,
}: {
  message: TwinMessage
  /** The conversation before this answer. A card that is already in it is not shown again. */
  earlier: TwinMessage[]
  streaming: boolean
  /** Runs when a link in the answer leads to another page. */
  onLeave: () => void
}) {
  const t = useTranslations('twin')
  const text = textOf(message)
  const seen = new Set(earlier.flatMap(cardsOf).map(contentOf))
  const cards = streaming
    ? []
    : cardsOf(message).filter(
        (card) => hasContent(card) && !seen.has(contentOf(card)),
      )
  if (!text && !cards.length) return null
  return (
    <div className="min-w-0">
      <span className="sr-only">{t('twin')} </span>
      {text && <Markdown text={text} />}
      {cards.map((card) => (
        <MotionDiv
          key={card.toolCallId}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="mt-6"
        >
          <TwinCard
            name={cardName(card.type)}
            data={card.output}
            onLeave={onLeave}
          />
        </MotionDiv>
      ))}
    </div>
  )
}

/** Questions that continue the topic, to ask with one click. */
export function FollowUps({
  message,
  onChoose,
}: {
  message: TwinMessage
  onChoose: (question: string) => void
}) {
  const t = useTranslations('twin')
  const questions = cardsOf(message).at(-1)?.input.followUps?.slice(0, 2)
  if (!questions?.length) return null
  return (
    <MotionDiv
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.2, ease: EASE_OUT }}
    >
      <ul
        aria-label={t('followUps')}
        className="flex flex-col items-start gap-2"
      >
        {questions.map((question) => (
          <li key={question}>
            <button
              type="button"
              onClick={() => onChoose(question)}
              className="text-paper/80 hover:text-paper min-h-9 rounded-[18px] px-4 py-1.5 text-left text-sm shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)] transition-colors hover:bg-white/6 pointer-coarse:min-h-11"
            >
              {question}
            </button>
          </li>
        ))}
      </ul>
    </MotionDiv>
  )
}

export const textOf = (message: TwinMessage) =>
  message.parts
    .flatMap((part) =>
      part.type === 'text' && part.text.trim() ? part.text.trim() : [],
    )
    .join('\n\n')
    // The model likes narrow spaces and special hyphens, which make words run together.
    .replace(/[\u00a0\u2009\u202f]/g, ' ')
    .replace(/[\u2010\u2011]/g, '-')

const cardsOf = (message: TwinMessage) =>
  message.parts
    .filter(isStaticToolUIPart)
    .filter((part) => part.state === 'output-available')

type Card = ReturnType<typeof cardsOf>[number]

const contentOf = ({ type, output }: Card) => JSON.stringify([type, output])

/** False if the record has nothing of what the model asked for. */
function hasContent(card: Card) {
  if (card.type === 'tool-showSkills') return card.output.skills.length > 0
  if (card.type === 'tool-showProjects') return card.output.projects.length > 0
  return true
}

/** False while there is nothing to read yet, also if the visitor stopped the answer before that. */
export const hasReply = (message: TwinMessage) =>
  Boolean(textOf(message)) || cardsOf(message).some(hasContent)

const cardName = <Name extends string>(type: `tool-${Name}`) =>
  type.slice('tool-'.length) as Name

export function Thinking() {
  const t = useTranslations('twin')
  return (
    <div aria-hidden className="flex items-center gap-3 py-1">
      <span className="flex items-center gap-1">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </span>
      <span className="shimmer-text text-[0.8125rem]">{t('thinking')}</span>
    </div>
  )
}
