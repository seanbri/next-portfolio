'use client'

import { useMotionValueEvent, useScroll } from 'motion/react'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { AccentDot } from '../ui/accent-dot'
import { buttonStyles } from '../ui/button-styles'
import { Glass } from '../ui/glass'
import { useTwin, useTwinTrigger } from './twin-provider'

/**
 * Floating button that opens the twin. Stays away from the intro, which has its own, the footer,
 * and the open panel.
 */
export function TwinLauncher() {
  const t = useTranslations('twin')
  const { open } = useTwin()
  const trigger = useTwinTrigger()
  const { scrollY } = useScroll()
  const [inRange, setInRange] = useState(false)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const pastIntro = y > window.innerHeight * 0.7
    const beforeFooter =
      y + window.innerHeight < document.documentElement.scrollHeight - 140
    setInRange(pastIntro && beforeFooter)
  })

  // Appearing makes it visible at once, because it may have to take the focus back from the panel.
  const state =
    inRange && !open
      ? 'transition-[opacity,transform]'
      : 'invisible translate-y-4 scale-[0.96] opacity-0 transition-[opacity,transform,visibility]'
  return (
    <div
      className={`ease-out-expo still:transition-none fixed right-5 bottom-5 z-50 duration-500 md:right-7 md:bottom-7 ${state}`}
    >
      <Glass
        as="button"
        type="button"
        interactive
        floating
        className={buttonStyles.glass}
        {...trigger}
      >
        <AccentDot />
        {t('open')}
      </Glass>
    </div>
  )
}
