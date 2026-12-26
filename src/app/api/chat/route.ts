import { createOpenRouter } from '@openrouter/ai-sdk-provider'
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStaticToolUIPart,
  isStepCount,
  safeValidateUIMessages,
  streamText,
  toUIMessageStream,
} from 'ai'
import { getTranslations } from 'next-intl/server'
import {
  MAX_BODY_BYTES,
  MAX_HISTORY,
  MAX_QUESTION_CHARS,
} from '@/lib/twin/limits'
import { buildInstructions } from '@/lib/twin/prompt'
import { isRateLimited } from '@/lib/twin/rate-limit'
import { twinTools } from '@/lib/twin/tools'
import type { TwinMessage } from '@/lib/twin/types'

const MODEL = 'openai/gpt-oss-120b'

export const maxDuration = 60

/** Answers a conversation with the twin. Every error is JSON with a text fit for visitors. */
export async function POST(request: Request) {
  const t = await getTranslations('twin.errors')
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    console.error('[twin] OPENROUTER_API_KEY is not set')
    return refuse(503, t('unavailable'))
  }

  if (await isRateLimited(request)) return refuse(429, t('tooManyQuestions'))

  const body = await readBody(request)
  if (body === undefined) return refuse(413, t('conversationTooLong'))

  const validated = await safeValidateUIMessages<TwinMessage>({
    messages: messagesIn(body),
    tools: twinTools,
  })
  if (!validated.success) return refuse(400, t('unreadable'))

  // Visitors may only send the conversation itself, never instructions.
  const messages = validated.data
    .filter(({ role }) => role === 'user' || role === 'assistant')
    .map(withoutAttachments)
    .filter(({ parts }) => parts.length > 0)
    .slice(-MAX_HISTORY)
  if (messages.at(-1)?.role !== 'user') return refuse(400, t('noQuestion'))
  if (messages.some(isTooLong))
    return refuse(413, t('questionTooLong', { max: MAX_QUESTION_CHARS }))

  const openrouter = createOpenRouter({ apiKey })
  const result = streamText({
    model: openrouter(MODEL, {
      reasoning: { effort: 'medium' },
      // Only providers that don't train on what visitors write or routinely store it. The privacy
      // notice promises this.
      provider: { data_collection: 'deny', zdr: true },
    }),
    instructions: await buildInstructions(),
    messages: await convertToModelMessages(messages, {
      tools: twinTools,
      ignoreIncompleteToolCalls: true,
    }),
    tools: twinTools,
    stopWhen: isStepCount(4),
    maxOutputTokens: 2000,
    temperature: 0.4,
    abortSignal: request.signal,
    // Errors are logged once, below, without the conversation.
    onError: () => {},
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      sendReasoning: false,
      onError: (error) => {
        console.error('[twin] answer failed:', describeError(error))
        return t('interrupted')
      },
    }),
  })
}

const refuse = (status: number, error: string) =>
  Response.json({ error }, { status })

/** Undefined when the body is too large. Stops reading there, whatever size the request claims. */
async function readBody(request: Request) {
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of request.body ?? []) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) return undefined
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

function messagesIn(body: string): unknown {
  try {
    return JSON.parse(body)?.messages
  } catch {
    return undefined
  }
}

/**
 * Keeps the parts a conversation here is made of: text, and the twin's cards. Of anything else the
 * AI SDK might download the content, from any address and of any size.
 */
const withoutAttachments = (message: TwinMessage): TwinMessage => ({
  ...message,
  parts: message.parts.filter(
    (part) =>
      part.type === 'text' ||
      (message.role === 'assistant' &&
        (part.type === 'step-start' || isStaticToolUIPart(part))),
  ),
})

function isTooLong({ role, parts }: TwinMessage) {
  if (role !== 'user') return false
  const length = parts.reduce(
    (sum, part) => sum + (part.type === 'text' ? part.text.length : 0),
    0,
  )
  return length > MAX_QUESTION_CHARS
}

/** Name, message and status only: the full error of an API call contains the conversation. */
function describeError(error: unknown) {
  if (!(error instanceof Error)) return 'unknown error'
  const status = 'statusCode' in error ? ` (status ${error.statusCode})` : ''
  return `${error.name}: ${error.message}${status}`
}
