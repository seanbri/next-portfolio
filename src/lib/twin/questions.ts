/*
 * Questions the record answers well, by their name in the messages, under "twin.questions".
 */

/** Offered while the conversation is empty. */
export const openingQuestions = [
  'work',
  'projects',
  'stack',
  'hire',
  'studies',
] as const

/** What the twin may suggest after an answer. Only add questions that the record can answer. */
export const nextQuestions = [
  ...openingQuestions,
  'start',
  'payments',
  'backend',
  'testing',
  'flutter',
  'thesis',
  'trDashboard',
  'creartion',
  'foodpool',
  'contact',
] as const
