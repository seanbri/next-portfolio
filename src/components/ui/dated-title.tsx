import type { ReactNode } from 'react'

/** A title with its year or years at the end of the line, or below it on phones. */
export function DatedTitle({
  years,
  children,
}: {
  years: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col justify-between gap-x-6 leading-6 sm:flex-row">
      {children}
      <p className="text-muted shrink-0 text-sm leading-6 tabular-nums">
        {years}
      </p>
    </div>
  )
}
