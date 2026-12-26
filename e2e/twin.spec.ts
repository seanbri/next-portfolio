import { expect, test } from '@playwright/test'
import { agree, mockTwin, mockUnfinishedTwin } from './twin-answers'

test('takes the focus, keeps it, and gives it back on Escape', async ({
  page,
}) => {
  await page.goto('/')
  const trigger = page.getByRole('button', { name: 'Ask AI' })
  await trigger.focus()
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog', { name: 'Sebastian’s digital twin' })
  await expect(dialog).toBeFocused()
  await agree(page)
  await expect(dialog.getByLabel('Your question')).toBeFocused()

  // Focus may leave for the browser's own controls (body), but never for the page behind.
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab')
    const outside = await page.evaluate(() => {
      const focused = document.activeElement
      return focused !== document.body && !focused?.closest('[role=dialog]')
    })
    expect(outside).toBe(false)
  }

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('takes no question before the visitor agrees, and asks once per visit', async ({
  page,
}) => {
  let sent = 0
  await mockTwin(page)
  page.on('request', (request) => {
    if (request.url().endsWith('/api/chat')) sent++
  })
  await page.goto('/')
  const open = page.getByRole('button', { name: 'Ask AI' })
  await open.click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('sent to OpenRouter')
  await expect(dialog.getByLabel('Your question')).toBeHidden()
  await expect(
    dialog.getByRole('button', { name: 'Where did you study?' }),
  ).toBeHidden()
  // Impatient visitors press Enter twice. That must not count as agreeing.
  await page.keyboard.press('Enter')
  await expect(dialog.getByLabel('Your question')).toBeHidden()
  expect(sent).toBe(0)

  await dialog.getByRole('link', { name: 'privacy notice' }).click()
  await expect(page).toHaveURL('/privacy#ai-twin')
  await expect(dialog).toBeHidden()

  await open.click()
  await agree(page)
  await page.keyboard.press('Escape')
  await open.click()
  await expect(dialog.getByLabel('Your question')).toBeFocused()

  await page.reload()
  await open.click()
  await expect(dialog.getByLabel('Your question')).toBeHidden()
})

test('gives the focus back to the floating button', async ({ page }) => {
  await page.goto('/')
  await page.locator('#journey').scrollIntoViewIfNeeded()
  // The hero has a button of the same name, further up in the page.
  const launcher = page.getByRole('button', { name: 'Ask my AI twin' }).last()
  await expect(launcher).toBeInViewport()
  await launcher.click()
  await page.getByRole('button', { name: 'Close chat' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(launcher).toBeFocused()
})

test('keeps the conversation across pages', async ({ page }) => {
  await mockTwin(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Ask AI' }).click()
  await agree(page)
  await page
    .getByRole('button', { name: 'Which projects are you proud of?' })
    .click()

  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('It began in my kitchen.')).toBeVisible()
  await expect(dialog.getByRole('status')).toHaveText(
    'Sebastian’s twin replied',
  )

  await dialog.getByRole('link', { name: 'FoodPool' }).click()
  await expect(page).toHaveURL('/projects/foodpool')
  await expect(dialog).toBeHidden()
  await expect(
    page.getByRole('heading', { level: 1, name: 'FoodPool' }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Ask AI' }).click()
  await expect(dialog.getByText('It began in my kitchen.')).toBeVisible()

  await dialog.getByRole('button', { name: 'New chat' }).click()
  await expect(dialog.getByText('It began in my kitchen.')).toBeHidden()
})

test('answers in words first, then shows the card and what to ask next', async ({
  page,
}) => {
  await mockTwin(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Ask AI' }).click()
  await agree(page)
  await page
    .getByRole('button', { name: 'Which projects are you proud of?' })
    .click()

  const dialog = page.getByRole('dialog')
  const text = await dialog.getByText('It began in my kitchen.').boundingBox()
  const card = await dialog
    .getByRole('link', { name: 'FoodPool' })
    .boundingBox()
  expect(text!.y).toBeLessThan(card!.y)

  const next = dialog.getByRole('button', {
    name: 'Why did you build FoodPool?',
  })
  await next.click()
  // Asked, and offered again only below the newest answer.
  await expect(dialog.getByText('It began in my kitchen.')).toHaveCount(2)
  await expect(next).toHaveCount(1)
  // The same card doesn’t come twice.
  await expect(dialog.getByRole('link', { name: 'FoodPool' })).toHaveCount(1)
  await expect(dialog.getByLabel('Your question')).toBeFocused()
  // The new question is at the top, so that its answer can be read from the beginning.
  const area = await dialog
    .getByRole('region', { name: 'Conversation' })
    .boundingBox()
  const question = await dialog
    .getByText('You: Why did you build FoodPool?')
    .boundingBox()
  expect(question!.y - area!.y).toBeLessThan(40)
})

test('leads from the chat to the contact section', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Ask AI' }).click()
  await agree(page)
  await page.getByRole('link', { name: 'reach the real me' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(
    page.getByRole('heading', { name: 'Let’s talk.' }),
  ).toBeInViewport()
})

test('explains a refused question and can try again', async ({ page }) => {
  await page.route('**/api/chat', (route) =>
    route.fulfill({
      status: 429,
      json: { error: 'Please give me a few minutes.' },
    }),
  )
  await page.goto('/')
  await page.getByRole('button', { name: 'Ask AI' }).click()
  await agree(page)
  await page.getByLabel('Your question').fill('Hi')
  await page.keyboard.press('Enter')
  const alert = page.getByRole('dialog').getByRole('alert')
  await expect(alert).toContainText('Please give me a few minutes.')

  await mockTwin(page)
  await alert.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('It began in my kitchen.')).toBeVisible()
  await expect(alert).toBeHidden()
})

test('does not announce a reply when it is stopped before the first word', async ({
  page,
}) => {
  await mockUnfinishedTwin(page)
  await page.goto('/')
  await page.getByRole('button', { name: 'Ask AI' }).click()
  await agree(page)
  await page.getByLabel('Your question').fill('Hi')
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('status')).toHaveText('Thinking')
  // By then the answer has begun, without anything to read in it.
  await page.waitForTimeout(300)

  await dialog.getByRole('button', { name: 'Stop answering' }).click()
  await expect(dialog.getByRole('button', { name: 'Send' })).toBeVisible()
  await expect(dialog.getByRole('status')).toBeEmpty()
  await expect(dialog.getByRole('alert')).toBeHidden()
})

test('shows no card when the record has nothing to show', async ({ page }) => {
  await mockTwin(page, {
    toolName: 'showSkills',
    input: { skills: ['COBOL'], followUps: ['What’s next?'] },
    output: { skills: [] },
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Ask AI' }).click()
  await agree(page)
  await page.getByLabel('Your question').fill('Do you know COBOL?')
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog')
  // Suggestions come last, so a card would be there by now.
  await expect(
    dialog.getByRole('button', { name: 'What’s next?' }),
  ).toBeVisible()
  await expect(
    dialog.getByRole('region', { name: 'Conversation' }).getByRole('list'),
  ).toHaveCount(1)
})

test('is not loaded before somebody wants it', async ({ page }) => {
  const scripts: string[] = []
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url())
  })
  await page.goto('/', { waitUntil: 'networkidle' })
  const before = scripts.length
  await page.getByRole('button', { name: 'Ask AI' }).hover()
  await expect.poll(() => scripts.length).toBeGreaterThan(before)
})
