import { describe, expect, it } from 'vitest'
import { twinTools } from './tools'
import type { TwinCards } from './types'

/** The data of a card, as the model would get it. */
const card = async <Name extends keyof TwinCards>(
  name: Name,
  input: TwinCards[Name]['input'],
) =>
  (await twinTools[name].execute!(input as never, {
    toolCallId: '1',
    messages: [],
    context: {},
  })) as TwinCards[Name]['output']

describe('showExperience', () => {
  it.each([
    ['all', ['Software Engineer', 'Associate Software Engineer']],
    ['current', ['Software Engineer']],
    ['previous', ['Associate Software Engineer']],
  ] as const)('shows the positions for "%s"', async (scope, titles) => {
    const { place } = await card('showExperience', { scope })
    expect(place.entries.map(({ title }) => title)).toEqual(titles)
  })
})

describe('showSkills', () => {
  const skillsFor = async (skills: string[]) =>
    (await card('showSkills', { skills })).skills

  it('shows only what was asked for, with or without a logo', async () => {
    expect(await skillsFor(['paypal express', 'Adyen'])).toEqual([
      'Adyen',
      'PayPal Express',
    ])
  })

  it('shows nothing instead of other skills when the record has no match', async () => {
    expect(await skillsFor(['COBOL'])).toEqual([])
  })

  it('shows the stack when no skill is named', async () => {
    const skills = await skillsFor([])
    expect(skills).toContain('TypeScript')
    expect(skills).not.toContain('API design')
  })
})

describe('showProjects', () => {
  const slugsFor = async (slugs: string[]) =>
    (await card('showProjects', { slugs })).projects.map(({ slug }) => slug)

  it('keeps the order of the answer and drops what is unknown or repeated', async () => {
    expect(
      await slugsFor(['foodpool', 'made-up', 'aquaplane', 'foodpool']),
    ).toEqual(['foodpool', 'aquaplane'])
  })

  it('shows nothing instead of other projects when none is known', async () => {
    expect(await slugsFor(['made-up'])).toEqual([])
  })

  it('shows three projects when none is named', async () => {
    expect(await slugsFor([])).toHaveLength(3)
  })
})
