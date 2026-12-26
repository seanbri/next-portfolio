import { describe, expect, it } from 'vitest'
import { findProject, getProjects, projectAfter } from '.'

const projects = await getProjects()

describe('every project', () => {
  it('has its own address', () => {
    const slugs = projects.map((project) => project.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  })

  it.each(projects)('$title is short', ({ summary, stack }) => {
    expect(summary.trim()).not.toBe('')
    expect(summary.length).toBeLessThanOrEqual(160)
    expect(stack.length).toBeGreaterThan(0)
    expect(stack.length).toBeLessThanOrEqual(6)
  })

  it.each(projects)('$title describes its images', ({ cover, blocks = [] }) => {
    const images = blocks.flatMap<{ alt: string }>((block) =>
      block.type === 'image'
        ? [block]
        : block.type === 'screens'
          ? block.screens
          : [],
    )
    for (const image of cover ? [cover, ...images] : images)
      expect(image.alt.trim()).not.toBe('')
  })
})

describe('the projects of the old site', () => {
  it.each(['aquaplane', 'creartion', 'foodpool'])(
    '%s still exists',
    async (slug) => {
      expect((await findProject(slug))?.slug).toBe(slug)
    },
  )
})

it('finds nothing for an unknown slug', async () => {
  expect(await findProject('does-not-exist')).toBeUndefined()
})

describe('projectAfter', () => {
  it('leads through every project and back to the first', async () => {
    const visited = [projects[0].slug]
    while (visited.length <= projects.length)
      visited.push((await projectAfter(visited.at(-1)!))!.slug)

    expect(new Set(visited).size).toBe(projects.length)
    expect(visited.at(-1)).toBe(projects[0].slug)
  })
})
