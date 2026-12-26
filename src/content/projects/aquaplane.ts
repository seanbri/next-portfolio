import { getTranslations } from 'next-intl/server'
import logo from './logos/aquaplane.svg'
import type { Project } from './types'

export async function aquaplane(): Promise<Project> {
  const t = await getTranslations('projects.aquaplane')
  return {
    slug: 'aquaplane',
    title: 'AQUAPLANE',
    summary: t('summary'),
    year: '2023',
    logo,
    stack: ['Java', 'Python', 'React', 'MySQL'],
    links: [
      {
        label: t('paperLink'),
        href: 'https://doi.org/10.1145/3583780.3614733',
      },
    ],
    blocks: [
      {
        type: 'text',
        heading: t('problem.heading'),
        text: t('problem.text'),
      },
      {
        type: 'list',
        heading: t('howItWorks.heading'),
        items: [
          t('howItWorks.measure'),
          t('howItWorks.compare'),
          t('howItWorks.explain'),
        ],
      },
      {
        type: 'text',
        heading: t('paper.heading'),
        text: t('paper.text'),
      },
    ],
  }
}
