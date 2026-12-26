/**
 * The career part of the record. The journey on the home page and everything the twin says
 * about Sebastian's career come from here, so keep it factual (sources: LinkedIn export, the text
 * of the old portfolio and Sebastian himself). The texts are in the messages, under "career".
 */

import { getFormatter, getTranslations } from 'next-intl/server'

type Position = {
  id: string
  title: string
  company: string
  location: string
  /** ISO month, e.g. "2025-04". */
  start: string
  /** ISO month, or undefined while the position is current. */
  end?: string
  /** A few short sentences for the journey. The twin tells it the same way. */
  shortNote: string
  /** What the note leaves out, one short line each. Only the twin tells these. */
  details: string[]
  /** The main tools: languages, then frameworks and libraries, services, testing, other tools. */
  stack: string[]
  /** Further tools, e.g. of a side project. The twin knows them, the journey leaves them out. */
  moreStack?: string[]
}

/** Newest first. */
async function getPositions(): Promise<Position[]> {
  const t = await getTranslations('career')
  return [
    {
      id: 'bauhaus-se',
      title: t('softwareEngineer.title'),
      company: 'BAUHAUS Deutschland',
      location: t('location'),
      start: '2025-04',
      shortNote: t('softwareEngineer.note'),
      details: [
        t('softwareEngineer.cards'),
        t('softwareEngineer.data'),
        t('softwareEngineer.communication'),
        t('softwareEngineer.quality'),
      ],
      stack: [
        'TypeScript',
        'React',
        'Next.js',
        'Adyen',
        'Cypress',
        'GitHub Copilot',
      ],
    },
    {
      id: 'bauhaus-ase',
      title: t('associate.title'),
      company: 'BAUHAUS Deutschland',
      location: t('location'),
      start: '2023-09',
      end: '2025-03',
      shortNote: t('associate.note'),
      details: [
        t('associate.trainee'),
        t('associate.app'),
        t('associate.web'),
        t('associate.sideProject'),
      ],
      stack: ['Dart', 'Flutter', 'TypeScript', 'React', 'Next.js', 'Cypress'],
      moreStack: ['Storybook', 'Google Cloud', 'Terraform', 'GA4'],
    },
  ]
}

const degree = {
  school: 'Universität Trier',
  germanSubject: 'Informatik',
  start: '2019-10',
  end: '2023-07',
}

export async function getEducation() {
  const t = await getTranslations('career')
  const { formatPeriod } = await getFormats()
  return {
    school: degree.school,
    degree: `${t('degree.title')} (${degree.germanSubject})`,
    period: formatPeriod(degree.start, degree.end),
    summary: t('degree.note'),
  }
}

export const certifications = [
  'Flutter & Dart — The Complete Guide',
  'Cypress — Web Automation Testing from Zero to Hero',
]

export async function getSkillGroups() {
  const t = await getTranslations('career')
  return [
    {
      name: t('skillGroups.languages'),
      skills: ['TypeScript', 'React', 'Next.js', 'Dart', 'Flutter'],
    },
    {
      name: t('skillGroups.testing'),
      skills: [
        'Cypress',
        t('skills.endToEndTesting'),
        t('skills.qa'),
        'Storybook',
      ],
    },
    {
      name: t('skillGroups.payments'),
      skills: [
        'Adyen',
        'PayPal Express',
        'Apple Pay',
        'Google Pay',
        t('skills.creditCards'),
        t('skills.checkoutFlows'),
      ],
    },
    {
      name: t('skillGroups.ai'),
      skills: ['GitHub Copilot'],
    },
    {
      name: t('skillGroups.cloud'),
      skills: ['Google Cloud', 'Terraform', 'GA4'],
    },
    {
      name: t('skillGroups.architecture'),
      skills: [
        t('skills.swr'),
        t('skills.apiContracts'),
        t('skills.apiDesign'),
        t('skills.integration'),
      ],
    },
  ]
}

/** LinkedIn's "top skills". */
export async function getTopSkills() {
  const t = await getTranslations('career')
  return ['Cypress', t('skills.endToEndTesting'), 'TypeScript']
}

export async function getSpokenLanguages() {
  const t = await getTranslations('career')
  return (['german', 'english', 'russian'] as const).map((language) => ({
    name: t(`spokenLanguages.${language}.name`),
    level: t(`spokenLanguages.${language}.level`),
  }))
}

export type Place = {
  name: string
  logo: 'bauhaus' | 'trier'
  /** Years. An entry without `to` is current. */
  entries: {
    title: string
    from: string
    to?: string
    note?: string
    stack?: string[]
  }[]
}

const year = (month: string) => month.slice(0, 4)

export async function getEmployment(): Promise<Place> {
  const positions = await getPositions()
  return {
    name: 'BAUHAUS',
    logo: 'bauhaus',
    entries: positions.map((p) => ({
      title: p.title,
      from: year(p.start),
      to: p.end && year(p.end),
      note: p.shortNote,
      stack: p.stack,
    })),
  }
}

export async function getUniversity(): Promise<Place> {
  const t = await getTranslations('career')
  return {
    name: degree.school,
    logo: 'trier',
    entries: [
      {
        title: t('degree.title'),
        from: year(degree.start),
        to: year(degree.end),
        note: t('degree.note'),
      },
    ],
  }
}

/** Employers and university in years, newest first. */
export const getJourney = () => Promise.all([getEmployment(), getUniversity()])

/**
 * All positions with their periods and durations worked out, as seen in the given ISO month
 * (this month by default). Counts the first and the last month, as LinkedIn does.
 */
export async function careerAt(month = currentMonth()) {
  const positions = await getPositions()
  const { formatMonth, formatPeriod, formatDuration } = await getFormats()
  const employer = positions[0].company
  const firstStart = positions
    .filter((p) => p.company === employer)
    .map((p) => p.start)
    .sort()[0]
  return {
    tenure: formatDuration(firstStart, month),
    since: formatMonth(firstStart),
    positions: positions.map((p) => ({
      ...p,
      stack: [...p.stack, ...(p.moreStack ?? [])],
      current: !p.end,
      period: formatPeriod(p.start, p.end),
      duration: formatDuration(p.start, p.end ?? month),
    })),
  }
}

function currentMonth() {
  return new Date().toISOString().slice(0, 7)
}

/** Writes ISO months, and the time between them, in the language of the site. */
async function getFormats() {
  const t = await getTranslations('career')
  const format = await getFormatter()

  const formatMonth = (month: string) =>
    format.dateTime(new Date(`${month}-01T00:00:00Z`), {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })

  const formatPeriod = (start: string, end?: string) =>
    t('period', {
      start: formatMonth(start),
      end: end ? formatMonth(end) : t('present'),
    })

  function formatDuration(start: string, end: string) {
    const index = (month: string) => {
      const [y, m] = month.split('-').map(Number)
      return y * 12 + m
    }
    const months = index(end) - index(start) + 1
    // Years or months that are zero leave a space behind.
    return t('duration', {
      years: Math.floor(months / 12),
      months: months % 12,
    }).trim()
  }

  return { formatMonth, formatPeriod, formatDuration }
}
