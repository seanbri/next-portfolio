'use client'

import { useTranslations } from 'next-intl'
import { setPausedMotion, usePausedMotion } from '@/lib/paused-motion'

export function PauseMotionButton({ className }: { className?: string }) {
  const t = useTranslations('ui')
  const paused = usePausedMotion()
  return (
    <button
      type="button"
      onClick={() => setPausedMotion(!paused)}
      className={className}
    >
      {t(paused ? 'resumeMotion' : 'pauseMotion')}
    </button>
  )
}
