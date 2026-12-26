import { getTranslations } from 'next-intl/server'
import { getProjects } from '@/content/projects'
import { Section } from '../section'
import { Reveal } from '../ui/reveal'
import { SectionHeading } from '../ui/section-heading'
import { ProjectRow } from './project-row'

export async function ProjectList() {
  const t = await getTranslations('home')
  const projects = await getProjects()
  return (
    <Section id="projects">
      <SectionHeading>{t('projects')}</SectionHeading>
      <ul className="space-y-12 md:space-y-14">
        {projects.map((project) => (
          <Reveal as="li" key={project.slug}>
            <ProjectRow project={project} />
          </Reveal>
        ))}
      </ul>
    </Section>
  )
}
