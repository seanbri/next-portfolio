import { getTranslations } from 'next-intl/server'
import cardDesktop from './images/tr-dashboard/desktop/card.webp'
import overviewDesktop from './images/tr-dashboard/desktop/overview.webp'
import returnsDesktop from './images/tr-dashboard/desktop/returns.webp'
import taxesDesktop from './images/tr-dashboard/desktop/taxes.webp'
import tradingDesktop from './images/tr-dashboard/desktop/trading.webp'
import wealthDesktop from './images/tr-dashboard/desktop/wealth.webp'
import cardMobile from './images/tr-dashboard/mobile/card.webp'
import overviewMobile from './images/tr-dashboard/mobile/overview.webp'
import returnsMobile from './images/tr-dashboard/mobile/returns.webp'
import taxesMobile from './images/tr-dashboard/mobile/taxes.webp'
import tradingMobile from './images/tr-dashboard/mobile/trading.webp'
import wealthMobile from './images/tr-dashboard/mobile/wealth.webp'
import logo from './logos/tr-dashboard.svg'
import type { Project } from './types'

const screens = [
  { id: 'overview', desktop: overviewDesktop, mobile: overviewMobile },
  { id: 'wealth', desktop: wealthDesktop, mobile: wealthMobile },
  { id: 'returns', desktop: returnsDesktop, mobile: returnsMobile },
  { id: 'trading', desktop: tradingDesktop, mobile: tradingMobile },
  { id: 'taxes', desktop: taxesDesktop, mobile: taxesMobile },
  { id: 'card', desktop: cardDesktop, mobile: cardMobile },
] as const

export async function trDashboard(): Promise<Project> {
  const t = await getTranslations('projects.trDashboard')
  return {
    slug: 'tr-dashboard',
    title: 'tr-dashboard',
    summary: t('summary'),
    note: t('note'),
    year: '2026',
    logo,
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Go', 'Docker'],
    blocks: [
      {
        type: 'text',
        heading: t('why.heading'),
        text: t('why.text'),
      },
      {
        type: 'screens',
        heading: t('tour.heading'),
        text: t('tour.text'),
        screens: screens.map(({ id, desktop, mobile }) => ({
          name: t(`screens.${id}.name`),
          text: t(`screens.${id}.text`),
          desktop,
          mobile,
          alt: t(`screens.${id}.alt`),
        })),
      },
    ],
  }
}
