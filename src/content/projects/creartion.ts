import { getTranslations } from 'next-intl/server'
import cover from './images/creartion.webp'
import logo from './logos/creartion.svg'
import { creartionTools as icons } from './logos/creartion-tools'
import type { Project } from './types'

const tools = [
  'select',
  'move',
  'resize',
  'rotate',
  'stretch',
  'color',
  'copy',
  'delete',
] as const

export async function creartion(): Promise<Project> {
  const t = await getTranslations('projects.creartion')
  return {
    slug: 'creartion',
    title: 'CreARtion',
    summary: t('summary'),
    year: '2021',
    logo,
    stack: ['C#', 'Unity'],
    cover: { src: cover, alt: t('cover') },
    blocks: [
      {
        type: 'text',
        heading: t('challenge.heading'),
        text: t('challenge.text'),
      },
      {
        type: 'text',
        heading: t('placing.heading'),
        text: t('placing.text'),
      },
      {
        type: 'tools',
        heading: t('toolsHeading'),
        items: tools.map((tool) => ({
          name: t(`tools.${tool}.name`),
          text: t(`tools.${tool}.text`),
          icon: icons[tool],
        })),
      },
    ],
  }
}
