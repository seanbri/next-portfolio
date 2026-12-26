import type { StaticImageData } from 'next/image'

export type ProjectImage = {
  src: StaticImageData
  alt: string
  caption?: string
}

/**
 * One screen of an app, from top to bottom. The tour shows the upper part: 16:9 of `desktop`, and 1:2 of
 * `mobile` on phones. Both should be at least that tall.
 */
export type ProjectScreen = {
  name: string
  text: string
  desktop: StaticImageData
  mobile: StaticImageData
  /** Has to fit both pictures. */
  alt: string
}

export type ProjectBlock =
  | { type: 'text'; heading?: string; text: string }
  | { type: 'list'; heading?: string; items: string[] }
  /** What a product offers, as a grid. Icons are paths on a 24 × 24 canvas. */
  | {
      type: 'tools'
      heading?: string
      items: { name: string; text: string; icon: string }[]
    }
  | ({ type: 'image' } & ProjectImage)
  /** The screens of an app, to click or swipe through. */
  | {
      type: 'screens'
      heading?: string
      text?: string
      screens: ProjectScreen[]
    }

export type Project = {
  slug: string
  title: string
  /** One or two sentences, at most 160 characters. */
  summary: string
  /** A short remark in grey below the summary, such as a disclaimer. */
  note?: string
  /** "2024" or "2023 – 2024" */
  year: string
  /** At most 6. */
  stack: string[]
  role?: string
  /** An SVG without a background, about 3:2, that works on black. */
  logo?: StaticImageData
  /** A large picture at the top of the project's page. */
  cover?: ProjectImage
  links?: { label: string; href: string }[]
  /** Optional details, usually 0 to 4. */
  blocks?: ProjectBlock[]
}
