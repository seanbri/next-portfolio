import { tool } from 'ai'
import { z } from 'zod'
import { toolIcons } from '@/assets/logos/tool-icons'
import { getEmployment, getSkillGroups, getUniversity } from '@/content/career'
import { profile } from '@/content/profile'
import { getProjects } from '@/content/projects'

/*
 * The model answers in words. Each tool adds one card below them (see components/twin/cards.tsx),
 * whose data comes from the content files, never from the model. If the record has nothing of what
 * the model asks for, the list stays empty and no card is shown.
 */

const MAX_PROJECTS = 3

const followUps = z
  .array(z.string())
  .optional()
  .describe(
    'Two questions from "Next questions" that continue this topic and have not been asked yet, in the language of the visitor.',
  )

/** What the model sees once a card is ready. It knows the facts already, from its instructions. */
const toModelOutput = () => ({
  type: 'text' as const,
  value:
    'The card will appear below your text. Now answer the question itself in your own words, as in the examples. The text has to make sense without the card, so don’t mention the card.',
})

export const twinTools = {
  showExperience: tool({
    description:
      "Adds Sebastian's positions at BAUHAUS with years and tools. For questions about the job, responsibilities, checkout or payments work, or the career. Not for why someone should hire Sebastian: that is showContact.",
    inputSchema: z.object({
      scope: z
        .enum(['all', 'current', 'previous'])
        .describe(
          "'current' for the present position, 'previous' for the one before, 'all' only if the question is about the whole career.",
        ),
      followUps,
    }),
    execute: async ({ scope }) => {
      const employment = await getEmployment()
      return {
        place: {
          ...employment,
          entries: employment.entries.filter(
            ({ to }) => scope === 'all' || !to === (scope === 'current'),
          ),
        },
      }
    },
    toModelOutput,
  }),

  showProjects: tool({
    description:
      "Adds up to 3 of Sebastian's projects with their tools and links to their pages. For questions about projects, the bachelor's thesis or apps built.",
    inputSchema: z.object({
      slugs: z
        .array(z.string())
        .describe(
          'Slugs from the record: exactly the projects you are going to mention, in that order. Empty for a first selection.',
        ),
      followUps,
    }),
    execute: async ({ slugs }) => {
      const projects = await getProjects()
      const requested = [...new Set(slugs)].flatMap(
        (slug) => projects.find((project) => project.slug === slug) ?? [],
      )
      return {
        projects: (slugs.length ? requested : projects)
          .slice(0, MAX_PROJECTS)
          .map(({ slug, title, note, year, logo, stack }) => ({
            slug,
            title,
            note,
            year,
            logo,
            stack,
          })),
      }
    },
    toModelOutput,
  }),

  showSkills: tool({
    description:
      "Adds Sebastian's skills with their logos. For questions about the tech stack or about certain tools.",
    inputSchema: z.object({
      skills: z
        .array(z.string())
        .describe(
          'Skill names from the record that the question is about. Empty for the whole tech stack.',
        ),
      followUps,
    }),
    execute: async ({ skills }) => {
      const all = (await getSkillGroups()).flatMap((group) => group.skills)
      // The whole stack is easier to scan without skills such as "API design", which have no logo.
      if (!skills.length)
        return { skills: all.filter((skill) => skill in toolIcons) }
      const wanted = new Set(skills.map((skill) => skill.toLowerCase()))
      return { skills: all.filter((skill) => wanted.has(skill.toLowerCase())) }
    },
    toModelOutput,
  }),

  showEducation: tool({
    description:
      "Adds Sebastian's degree and university. For questions about studies or education.",
    inputSchema: z.object({ followUps }),
    execute: async () => ({ place: await getUniversity() }),
    toModelOutput,
  }),

  showContact: tool({
    description:
      "Adds buttons for Sebastian's email and LinkedIn. For getting in touch, why someone should hire Sebastian, or anything the record doesn't answer.",
    inputSchema: z.object({ followUps }),
    execute: async () => ({
      email: profile.email,
      linkedin: profile.linkedin,
    }),
    toModelOutput,
  }),
}
