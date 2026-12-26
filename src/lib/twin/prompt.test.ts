import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getProjects } from '@/content/projects'
import { buildInstructions } from './prompt'

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-24T12:00:00Z') })
})
afterEach(() => {
  vi.useRealTimers()
})

it.each(await getProjects())(
  'knows the project $title',
  async ({ slug, title, summary }) => {
    const instructions = await buildInstructions()
    expect(instructions).toContain(title)
    expect(instructions).toContain(summary)
    // The model needs the slug to show the project's card.
    expect(instructions).toContain(slug)
  },
)

it('knows today’s date and how long the current position has lasted', async () => {
  const instructions = await buildInstructions()
  expect(instructions).toContain('December 24, 2026')
  expect(instructions).toContain('Apr 2025 – Present (1 yr 9 mos)')
  expect(instructions).toContain('3 yrs 4 mos')
})
