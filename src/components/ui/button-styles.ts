/** The site's actions, for links and buttons alike. Glass actions combine `base` with <Glass>. */
const base =
  'inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full text-sm'

export const buttonStyles = {
  glass: `${base} px-6 font-medium text-paper`,
  solid: `${base} bg-white/92 px-6 font-medium text-ink transition-[background-color,transform] duration-500 ease-out-expo hover:bg-white active:scale-[0.97]`,
  quiet: `${base} px-5 text-paper/85 transition-colors hover:text-paper`,
}

/** A link that stands on its own or in a list, not in running text. */
export const textLinkStyle =
  'inline-flex items-center underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white'

/** The name of something that has its own page. Needs a `group` around what is clickable. */
export const titleLinkStyle =
  'underline decoration-white/25 decoration-1 underline-offset-[6px] transition-colors duration-300 group-hover:decoration-accent'
