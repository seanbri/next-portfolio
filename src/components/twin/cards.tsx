import type { ReactNode } from 'react'
import type { TwinCards } from '@/lib/twin/types'
import { ProjectRow } from '../projects/project-row'
import { buttonStyles } from '../ui/button-styles'
import { ExternalLink } from '../ui/external-link'
import { PlaceHistory } from '../ui/place-history'
import { Tools } from '../ui/tools'

/*
 * What an answer shows below its text. The text is the answer; a card adds only what is better seen
 * than read, in the look of the home page. So cards have no title and don't repeat the text.
 */

type CardName = keyof TwinCards
type CardProps<K extends CardName> = {
  data: TwinCards[K]['output']
  onLeave: () => void
}

const cards: { [K in CardName]: (props: CardProps<K>) => ReactNode } = {
  showExperience: ({ data }) => <PlaceHistory place={data.place} brief />,
  showEducation: ({ data }) => <PlaceHistory place={data.place} brief />,
  showProjects: Projects,
  showSkills: ({ data }) => <Tools names={data.skills} />,
  showContact: Contact,
}

/** `onLeave` runs when a link leads to another page. */
export function TwinCard<K extends CardName>({
  name,
  data,
  onLeave,
}: { name: K } & CardProps<K>) {
  return cards[name]({ data, onLeave })
}

function Projects({ data, onLeave }: CardProps<'showProjects'>) {
  return (
    <ul className="space-y-6">
      {data.projects.map((project) => (
        <li key={project.slug}>
          <ProjectRow project={project} onNavigate={onLeave}>
            <div className="mt-2.5">
              <Tools names={project.stack} />
            </div>
          </ProjectRow>
        </li>
      ))}
    </ul>
  )
}

function Contact({ data }: CardProps<'showContact'>) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a href={`mailto:${data.email}`} className={buttonStyles.solid}>
        {data.email.toLowerCase()}
      </a>
      <ExternalLink href={data.linkedin} className={buttonStyles.quiet}>
        LinkedIn
      </ExternalLink>
    </div>
  )
}
