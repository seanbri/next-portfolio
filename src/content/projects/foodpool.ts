import { getTranslations } from 'next-intl/server'
import cover from './images/foodpool.webp'
import logo from './logos/foodpool.svg'
import type { Project } from './types'

export async function foodpool(): Promise<Project> {
  const t = await getTranslations('projects.foodpool')
  return {
    slug: 'foodpool',
    title: 'FoodPool',
    summary: t('summary'),
    year: '2020',
    logo,
    stack: ['Dart', 'Flutter', 'Firebase'],
    cover: { src: cover, alt: t('cover') },
    blocks: [
      {
        type: 'text',
        heading: t('why.heading'),
        text: t('why.text'),
      },
      {
        type: 'list',
        heading: t('features.heading'),
        items: [
          t('features.recipes'),
          t('features.plan'),
          t('features.shoppingList'),
        ],
      },
    ],
  }
}
