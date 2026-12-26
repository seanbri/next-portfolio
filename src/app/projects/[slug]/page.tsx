import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { JsonLd } from '@/components/json-ld'
import { ProjectBlocks } from '@/components/projects/project-blocks'
import { SectionLink } from '@/components/section-link'
import { textLinkStyle, titleLinkStyle } from '@/components/ui/button-styles'
import { ExternalLink } from '@/components/ui/external-link'
import { titleStyle } from '@/components/ui/section-heading'
import { Tools } from '@/components/ui/tools'
import { profile } from '@/content/profile'
import { findProject, getProjects, projectAfter } from '@/content/projects'
import { pageMetadata } from '@/lib/metadata'

type Props = PageProps<'/projects/[slug]'>

/**
 * Everything on this page depends on the project, so there is no shared part that Next.js could load
 * ahead for all projects. Links use `prefetch` instead, which loads the whole page before the click.
 * A <Suspense> placeholder would end up in the HTML and hide the text from visitors without JavaScript.
 */
export const instant = false

export const generateStaticParams = async () =>
  (await getProjects()).map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await findProject((await params).slug)
  if (!project) return {}
  return pageMetadata({
    title: project.title,
    description: [project.summary, project.note].filter(Boolean).join(' '),
    path: `/projects/${project.slug}`,
  })
}

export default async function ProjectPage({ params }: Props) {
  const project = await findProject((await params).slug)
  if (!project) notFound()
  const t = await getTranslations('projectPage')
  const {
    title,
    summary,
    note,
    year,
    role,
    stack,
    logo,
    cover,
    blocks,
    links,
  } = project
  const next = await projectAfter(project.slug)

  const facts = [
    { label: t('year'), value: year },
    ...(role ? [{ label: t('role'), value: role }] : []),
    { label: t('stack'), value: <Tools names={stack} /> },
  ]

  return (
    <article className="mx-auto w-full max-w-2xl px-5 pt-36 pb-24 md:pt-44">
      <JsonLd
        data={{
          '@type': 'CreativeWork',
          name: title,
          description: summary,
          dateCreated: year,
          url: `${profile.url}/projects/${project.slug}`,
          creator: { '@type': 'Person', name: profile.name, url: profile.url },
        }}
      />

      {logo && <Image src={logo} alt="" className="mb-6 h-10.5 w-auto" />}
      <h1 className={titleStyle}>{title}</h1>
      <p className="text-paper/80 mt-4 leading-relaxed">{summary}</p>
      {note && <p className="text-faint mt-2 text-[0.9375rem]">{note}</p>}

      <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-5 border-t border-white/10 pt-6">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-muted text-[0.8125rem]">{label}</dt>
            <dd className="mt-1 text-[0.9375rem]">{value}</dd>
          </div>
        ))}
      </dl>

      {links && (
        <ul className="mt-6 flex flex-wrap gap-x-6">
          {links.map(({ label, href }) => (
            <li key={href}>
              <ExternalLink href={href} className={`min-h-11 ${textLinkStyle}`}>
                {label}
              </ExternalLink>
            </li>
          ))}
        </ul>
      )}

      {cover && (
        <Image
          src={cover.src}
          alt={cover.alt}
          preload
          fetchPriority="high"
          sizes="(min-width: 44rem) 40rem, 92vw"
          className="mt-10 aspect-16/10 w-full rounded-3xl object-cover"
        />
      )}

      {blocks && (
        <div className="mt-12 space-y-12">
          <ProjectBlocks blocks={blocks} />
        </div>
      )}

      <nav
        aria-label={t('moreProjects')}
        className="mt-20 flex flex-wrap items-center justify-between gap-6 border-t border-white/10 pt-8"
      >
        <SectionLink
          section="projects"
          className="text-paper/80 hover:text-paper inline-flex min-h-11 items-center"
        >
          {t('allProjects')}
        </SectionLink>
        {next && (
          <Link
            href={`/projects/${next.slug}`}
            prefetch
            className="group inline-flex min-h-11 items-center gap-2"
          >
            <span className="text-muted">
              {t.rich('next', {
                hidden: (children) => (
                  <span className="sr-only">{children}</span>
                ),
              })}
            </span>{' '}
            <span className={`font-medium ${titleLinkStyle}`}>
              {next.title}
            </span>
          </Link>
        )}
      </nav>
    </article>
  )
}
