import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Project } from '@/content/projects'
import { titleLinkStyle } from '../ui/button-styles'
import { DatedTitle } from '../ui/dated-title'

/** Logo, name, year and a short description, on the same lines as the journey. The name is the only link; it covers the row. */
export function ProjectRow({
  project,
  onNavigate,
  children,
}: {
  project: Pick<Project, 'slug' | 'title' | 'note' | 'year' | 'logo'> &
    Partial<Pick<Project, 'summary'>>
  onNavigate?: () => void
  /** What follows below the description. */
  children?: ReactNode
}) {
  const { slug, title, summary, note, year, logo } = project
  return (
    <article className="group has-[a:focus-visible]:outline-accent relative flex gap-4 rounded-lg has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-8">
      <div className="w-10 shrink-0">
        {logo && (
          <Image
            src={logo}
            alt=""
            className="ease-out-expo mx-auto h-6.5 w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="grow">
        <DatedTitle years={year}>
          <h3 className="font-medium">
            <Link
              href={`/projects/${slug}`}
              prefetch
              onNavigate={onNavigate}
              className={`outline-none after:absolute after:inset-0 ${titleLinkStyle}`}
            >
              {title}
            </Link>
          </h3>
        </DatedTitle>
        {summary && (
          <p className="text-paper/75 mt-1.5 max-w-136 text-[0.9375rem] leading-relaxed text-pretty">
            {summary}
          </p>
        )}
        {note && <p className="text-faint mt-1.5 text-[0.8125rem]">{note}</p>}
        {children}
      </div>
    </article>
  )
}
