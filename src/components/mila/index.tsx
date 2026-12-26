'use client'

import { useInView } from 'motion/react'
import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { useRef, useState } from 'react'
import { MilaCanvas, StillMila } from './artwork'

const LivingMila = dynamic(
  () => import('./living-mila').then((m) => m.LivingMila),
  { ssr: false, loading: StillMila },
)

/** Sebastian's dog, drawn. Nothing of her is loaded until she is about to scroll into view. */
export function Mila({ className = '' }: { className?: string }) {
  const t = useTranslations('ui')
  const ref = useRef<HTMLButtonElement>(null)
  const near = useInView(ref, { once: true, margin: '600px' })
  const [pets, setPets] = useState(0)
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => setPets(pets + 1)}
      aria-label={t('petMila')}
      className={`rounded-2xl ${className}`}
    >
      {near ? <LivingMila pets={pets} /> : <MilaCanvas />}
    </button>
  )
}
