import type { Page } from '@playwright/test'

type Card = { toolName: string; input: object; output: object }

const projectCard: Card = {
  toolName: 'showProjects',
  input: { slugs: ['foodpool'], followUps: ['Why did you build FoodPool?'] },
  output: {
    projects: [
      {
        slug: 'foodpool',
        title: 'FoodPool',
        summary: 'Plans the meals of the week.',
        year: '2020',
        stack: ['Dart', 'Flutter'],
      },
    ],
  },
}

export const experienceCard: Card = {
  toolName: 'showExperience',
  input: { scope: 'all' },
  output: {
    place: {
      name: 'BAUHAUS',
      logo: 'bauhaus',
      entries: [
        { title: 'Software Engineer', from: '2025', stack: ['TypeScript'] },
        {
          title: 'Associate Software Engineer',
          from: '2023',
          to: '2025',
          stack: ['Dart', 'Flutter'],
        },
      ],
    },
  },
}

/** Answers every question with a card and a sentence, without a server or a model. */
export async function mockTwin(page: Page, card = projectCard) {
  const { toolName, input, output } = card
  const chunks = [
    { type: 'start' },
    { type: 'start-step' },
    {
      type: 'tool-input-available',
      toolCallId: '1',
      toolName,
      input,
    },
    {
      type: 'tool-output-available',
      toolCallId: '1',
      output,
    },
    { type: 'finish-step' },
    { type: 'start-step' },
    { type: 'text-start', id: 't' },
    { type: 'text-delta', id: 't', delta: 'It began in **my kitchen**.' },
    { type: 'text-end', id: 't' },
    { type: 'finish-step' },
    { type: 'finish' },
  ]
  await page.route('**/api/chat', (route) =>
    route.fulfill({
      headers: {
        'content-type': 'text/event-stream',
        'x-vercel-ai-ui-message-stream': 'v1',
      },
      body: [...chunks.map((c) => JSON.stringify(c)), '[DONE]']
        .map((data) => `data: ${data}\n\n`)
        .join(''),
    }),
  )
}

/** Starts every answer with a card, but never gets any further. Ends when it is stopped. */
export const mockUnfinishedTwin = (page: Page) =>
  page.addInitScript(() => {
    const chunks = [
      { type: 'start' },
      { type: 'start-step' },
      { type: 'tool-input-start', toolCallId: '1', toolName: 'showProjects' },
    ]
    const realFetch = window.fetch
    window.fetch = async (input, init) => {
      if (!String(input).endsWith('/api/chat')) return realFetch(input, init)
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          for (const chunk of chunks)
            controller.enqueue(
              new TextEncoder().encode(`data: ${JSON.stringify(chunk)}\n\n`),
            )
          init?.signal?.addEventListener('abort', () =>
            controller.error(new DOMException('Stopped', 'AbortError')),
          )
        },
      })
      return new Response(body, {
        headers: { 'content-type': 'text/event-stream' },
      })
    }
  })

/** Accepts the notice that comes before the first question. */
export const agree = (page: Page) =>
  page.getByRole('button', { name: 'Agree and start chatting' }).click()
