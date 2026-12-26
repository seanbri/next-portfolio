'use client'

import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import type { ReactNode } from 'react'
import { usePausedMotion } from '@/lib/paused-motion'

/**
 * Applies the device setting and the visitor's "Pause motion" choice to everything that moves.
 * Below it, `useReducedMotionConfig()` answers for both.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const paused = usePausedMotion()
  return (
    <MotionConfig reducedMotion={paused ? 'always' : 'user'}>
      {/*
        `strict` guards the download size: never use `motion.div`, and import elements from
        motion/react-m by name, because `import * as m` also brings its drag-to-sort lists.
      */}
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  )
}
