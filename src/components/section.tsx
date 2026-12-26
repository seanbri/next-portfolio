import type { ReactNode } from 'react'

/** A section of the home page. Its top padding keeps the heading clear of the nav bar. */
export function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section
      id={id}
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl px-5 pt-24 pb-12 md:pt-28 md:pb-16"
    >
      {children}
    </section>
  )
}
