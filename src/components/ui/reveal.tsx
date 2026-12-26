'use client'

import { div, h2, li, p } from 'motion/react-m'
import type { ReactNode } from 'react'
import { EASE_OUT } from '@/lib/motion'

const COMPONENTS = { div, h2, li, p }

type RevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  as?: keyof typeof COMPONENTS
}

/** Lets content rise into place when it scrolls into view. Short, so that nobody waits for it. */
export function Reveal({
  children,
  className,
  delay = 0,
  as = 'div',
}: RevealProps) {
  const Component = COMPONENTS[as]
  return (
    <Component
      data-reveal
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay, ease: EASE_OUT }}
    >
      {children}
    </Component>
  )
}
