import { Reveal } from './reveal'

/** The one title of a page. */
export const titleStyle =
  'text-[clamp(2rem,5vw,2.75rem)] leading-tight font-medium tracking-[-0.035em]'

export function SectionHeading({ children }: { children: string }) {
  return (
    <Reveal
      as="h2"
      className="mb-8 text-[1.375rem] leading-tight font-medium tracking-[-0.02em] md:text-[1.5rem]"
    >
      {children}
    </Reveal>
  )
}
