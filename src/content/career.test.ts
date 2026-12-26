import { describe, expect, it } from 'vitest'
import { careerAt, getJourney } from './career'

describe('careerAt', () => {
  it('counts the first and the last month of a finished position', async () => {
    const associate = (await careerAt('2026-12')).positions[1]

    // LinkedIn shows "September 2023 – March 2025 (1 year 7 months)".
    expect(associate).toMatchObject({
      title: 'Associate Software Engineer',
      period: 'Sep 2023 – Mar 2025',
      duration: '1 yr 7 mos',
      current: false,
    })
  })

  it('counts the current position up to the given month', async () => {
    expect((await careerAt('2026-12')).positions[0]).toMatchObject({
      title: 'Software Engineer',
      period: 'Apr 2025 – Present',
      duration: '1 yr 9 mos',
      current: true,
    })
  })

  it('counts the tenure across all positions', async () => {
    // LinkedIn shows "3 years 4 months" in December 2026.
    expect(await careerAt('2026-12')).toMatchObject({
      tenure: '3 yrs 4 mos',
      since: 'Sep 2023',
    })
  })

  it.each([
    ['2025-04', '1 mo'],
    ['2025-05', '2 mos'],
    ['2026-03', '1 yr'],
    ['2026-04', '1 yr 1 mo'],
    ['2027-03', '2 yrs'],
  ])('in %s the current position has lasted %s', async (month, duration) => {
    expect((await careerAt(month)).positions[0].duration).toBe(duration)
  })
})

describe('getJourney', async () => {
  const journey = await getJourney()

  it('tells the career in years, newest first, ending with the degree', () => {
    expect(
      journey.map((place) => [
        place.name,
        place.entries.map((entry) => [entry.title, entry.from, entry.to]),
      ]),
    ).toEqual([
      [
        'BAUHAUS',
        [
          ['Software Engineer', '2025', undefined],
          ['Associate Software Engineer', '2023', '2025'],
        ],
      ],
      ['Universität Trier', [['B.Sc. Computer Science', '2019', '2023']]],
    ])
  })

  it('shows only the main tools, while the full career lists all of them', async () => {
    const associate = journey[0].entries[1]
    expect(associate.stack).toContain('Flutter')
    expect(associate.stack).not.toContain('Terraform')
    expect((await careerAt()).positions[1].stack).toEqual(
      expect.arrayContaining(['Flutter', 'Terraform', 'Google Cloud', 'GA4']),
    )
  })
})
