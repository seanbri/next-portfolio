'use client'

import { AccentDot } from '../ui/accent-dot'
import { useTwinTrigger } from './twin-provider'

export function TwinButton({
  children,
  className,
}: {
  children: string
  className: string
}) {
  return (
    <button type="button" {...useTwinTrigger()} className={className}>
      <AccentDot />
      {children}
    </button>
  )
}
