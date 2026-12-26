import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, test } from '@playwright/test'
import { agree, experienceCard, mockTwin } from './twin-answers'

// Content that is still fading in would fail the contrast rules for no good reason.
test.use({ contextOptions: { reducedMotion: 'reduce' } })

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(
    violations.map(({ id, nodes }) => [id, nodes.map((node) => node.html)]),
  ).toEqual([])
}

for (const path of [
  '/',
  '/projects/aquaplane',
  '/projects/foodpool',
  '/projects/tr-dashboard',
  '/privacy',
  '/not-a-page',
]) {
  test(`${path} has no violations`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' })
    await expectNoViolations(page)
  })
}

test('a screen in full has no violations', async ({ page }) => {
  await page.goto('/projects/tr-dashboard')
  await page.getByRole('button', { name: 'Open the Overview screen' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expectNoViolations(page)
})

test('the open menu has no violations', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu' }).click()
  await expectNoViolations(page)
})

test('the chat has no violations, empty and with an answer', async ({
  page,
}) => {
  await mockTwin(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Ask AI' }).click()
  await expect(page.getByRole('dialog')).toBeFocused()
  // The panel fades in even with reduced motion.
  await page.waitForTimeout(700)
  await expectNoViolations(page)

  await agree(page)
  await expectNoViolations(page)

  await page.getByRole('button', { name: 'Where did you study?' }).click()
  await expect(page.getByText('It began in my kitchen.')).toBeVisible()
  await page.waitForTimeout(800)
  await expectNoViolations(page)
})

test('the career in the chat has no violations', async ({ page }) => {
  await mockTwin(page, experienceCard)
  await page.goto('/')
  await page.getByRole('button', { name: 'Ask AI' }).click()
  await agree(page)
  await page
    .getByRole('button', { name: 'What do you work on at BAUHAUS?' })
    .click()
  await expect(
    page.getByRole('heading', { name: 'Associate Software Engineer' }).last(),
  ).toBeVisible()
  await page.waitForTimeout(800)
  await expectNoViolations(page)
})
