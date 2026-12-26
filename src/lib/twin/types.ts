import type { InferUITools, UIDataTypes, UIMessage } from 'ai'
import type { twinTools } from './tools'

/** The cards by tool name, typed end to end from the tools. */
export type TwinCards = InferUITools<typeof twinTools>
export type TwinMessage = UIMessage<never, UIDataTypes, TwinCards>
