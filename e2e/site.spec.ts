import { expect, test } from '@playwright/test'

const pages = ['/', '/projects/aquaplane', '/privacy', '/not-a-page']

test('old project addresses lead to the new pages', async ({ request }) => {
  for (const slug of ['aquaplane', 'creartion', 'foodpool']) {
    const response = await request.get(`/p/${slug}`, { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toBe(`/projects/${slug}`)
    expect((await request.get(`/projects/${slug}`)).status()).toBe(200)
  }
})

test('the address of the project list leads to the list on the home page', async ({
  page,
}) => {
  await page.goto('/projects')
  await expect(page).toHaveURL('/#projects')
  await expect(page.getByRole('heading', { name: 'Projects' })).toBeInViewport()
})

test('unknown projects show the not-found page', async ({ page }) => {
  await page.goto('/projects/does-not-exist')
  await expect(
    page.getByRole('heading', { name: 'Page not found' }),
  ).toBeVisible()
})

test('section links work from every page and move the keyboard along', async ({
  page,
}) => {
  await page.goto('/projects/aquaplane')
  const nav = page.getByRole('navigation', { name: 'Primary' })
  await expect(nav.getByRole('link', { name: 'Projects' })).toHaveAttribute(
    'aria-current',
    'true',
  )

  await nav.getByRole('link', { name: 'Journey' }).click()
  await expect(page).toHaveURL('/#journey')
  await expect(page.getByRole('heading', { name: 'Journey' })).toBeInViewport()

  await nav.getByRole('link', { name: 'Contact' }).click()
  await expect(page).toHaveURL('/#contact')
  await expect(
    page.getByRole('heading', { name: 'Let’s talk.' }),
  ).toBeInViewport()
  await expect(page.locator('#contact')).toBeFocused()
})

test('the first Tab offers to skip to the content', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await expect(skip).toBeInViewport()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('main').getByRole('link', { name: 'Get in touch' }),
  ).toBeFocused()
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })

  test('the menu opens, closes with Escape, and closes after a choice', async ({
    page,
  }) => {
    await page.goto('/')
    const button = page.getByRole('button', { name: 'Menu' })
    const projects = page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Projects' })
    await expect(projects).toBeHidden()

    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Tab')
    await expect(
      page
        .getByRole('navigation', { name: 'Primary' })
        .getByRole('link', { name: 'Journey' }),
    ).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(projects).toBeHidden()
    await expect(button).toBeFocused()

    await button.click()
    await projects.click()
    await expect(projects).toBeHidden()
    await expect(
      page.getByRole('heading', { name: 'Projects' }),
    ).toBeInViewport()
  })
})

test('the screens of an app can be picked and opened', async ({ page }) => {
  await page.goto('/projects/tr-dashboard')
  const tabs = page.getByRole('group', { name: 'Screens' })
  const taxes = tabs.getByRole('button', { name: 'Taxes' })
  await expect(tabs.getByRole('button', { name: 'Overview' })).toHaveAttribute(
    'aria-current',
    'true',
  )

  await taxes.click()
  await expect(taxes).toHaveAttribute('aria-current', 'true')
  const open = page.getByRole('button', { name: 'Open the Taxes screen' })
  await expect(open).toBeInViewport()

  await open.click()
  const dialog = page.getByRole('dialog', { name: 'Taxes screen' })
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(open).toBeFocused()
})

test('a phone changes the screens of an app with arrows', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/projects/tr-dashboard')
  await expect(page.getByRole('group', { name: 'Screens' })).toBeHidden()

  const previous = page.getByRole('button', { name: 'Previous screen' })
  await expect(previous).toBeDisabled()
  await page.getByRole('button', { name: 'Next screen' }).click()
  await expect(page.getByText('Wealth, screen 2 of 6')).toBeAttached()
  await previous.click()
  await expect(page.getByText('Overview, screen 1 of 6')).toBeAttached()
})

test('pausing motion stops everything and is remembered', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('canvas')).toBeAttached()
  const background = { clip: { x: 0, y: 80, width: 1280, height: 200 } }
  // Moving first, or the comparison below would prove nothing.
  await expect
    .poll(async () => {
      const first = await page.screenshot(background)
      await page.waitForTimeout(300)
      return first.equals(await page.screenshot(background))
    })
    .toBe(false)

  await page.getByRole('button', { name: 'Pause motion' }).click()
  await page.waitForTimeout(2000)
  const paused = await page.screenshot(background)
  await page.waitForTimeout(1000)
  expect(paused.equals(await page.screenshot(background))).toBe(true)

  await page.reload()

  await expect(
    page.getByRole('button', { name: 'Resume motion' }),
  ).toBeAttached()
  // Longer than the shader ever waits before it starts.
  await page.waitForTimeout(3500)
  await expect(page.locator('canvas')).not.toBeAttached()
  await expect(page.getByRole('heading', { name: 'Let’s talk.' })).toHaveCSS(
    'opacity',
    '1',
  )
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('a project page has its text', async ({ page }) => {
    await page.goto('/projects/creartion')
    await expect(
      page.getByRole('heading', { level: 1, name: 'CreARtion' }),
    ).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Rotate' })).toBeVisible()
  })

  test('everything can be read', async ({ page }) => {
    await page.goto('/')
    for (const name of [
      'Sebastian Britner',
      'Journey',
      'Projects',
      'Let’s talk.',
    ]) {
      const heading = page.getByRole('heading', { name, exact: true })
      await expect(heading).toHaveCSS('opacity', '1')
      await expect(heading).toHaveCSS('filter', 'none')
    }
  })
})

for (const path of pages) {
  test(`${path} fits a 320px screen, also with text at 200%`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto(path)
    const overflowing = () =>
      page.evaluate(() =>
        // The body clips, so look for elements that stick out instead of a scroll bar.
        [...document.querySelectorAll('main *, header *, footer *')]
          .filter((el) => {
            const { left, right, width } = el.getBoundingClientRect()
            return width > 0 && (right > innerWidth + 1 || left < -1)
          })
          .filter((el) => !el.closest('svg'))
          .map((el) => `${el.tagName} ${el.textContent?.slice(0, 40)}`),
      )
    expect(await overflowing()).toEqual([])

    await page.setViewportSize({ width: 640, height: 800 })
    await page.addStyleTag({ content: 'html { font-size: 200% }' })
    expect(await overflowing()).toEqual([])
  })
}

test('loads less than 220 KB of scripts on the home page', async ({ page }) => {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  const scripts = new Set<string>()
  let bytes = 0
  cdp.on('Network.responseReceived', ({ requestId, type }) => {
    if (type === 'Script') scripts.add(requestId)
  })
  cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    if (scripts.has(requestId)) bytes += encodedDataLength
  })
  await page.goto('/')
  // Time for what the page fetches by itself after loading.
  await page.waitForTimeout(2000)
  expect(bytes).toBeGreaterThan(100_000)
  expect(bytes).toBeLessThan(220_000)
})

test('every page has its own social image and address', async ({ request }) => {
  const images = new Set<string>()
  for (const path of ['/', '/projects/aquaplane', '/projects/foodpool']) {
    const html = await (await request.get(path)).text()
    const image = /property="og:image" content="([^"]+)"/.exec(html)?.[1]
    expect(image, path).toBeTruthy()
    images.add(new URL(image!).pathname)
    expect(
      (await request.get(new URL(image!).pathname)).headers()['content-type'],
    ).toBe('image/png')
    expect(/rel="canonical" href="([^"]+)"/.exec(html)?.[1]).toMatch(
      path === '/' ? /\.app\/?$/ : new RegExp(`${path}$`),
    )
  }
  expect(images.size).toBe(3)
})

test('the privacy notice can be reached from every page', async ({ page }) => {
  await page.goto('/projects/foodpool')
  await page
    .getByRole('contentinfo')
    .getByRole('link', { name: 'Privacy' })
    .click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Privacy' }),
  ).toBeVisible()
})

test('a project opens without waiting for the network', async ({
  page,
  context,
}) => {
  const loadedAhead = page.waitForResponse(
    (response) =>
      response.url().includes('/projects/foodpool') &&
      !!response
        .request()
        .headers()
        ['next-router-segment-prefetch']?.endsWith('__PAGE__'),
  )
  await page.goto('/')
  const link = page.locator('#projects').getByRole('link', { name: 'FoodPool' })
  await link.scrollIntoViewIfNeeded()
  await (await loadedAhead).finished()

  // Everything the page needs, except pictures, has to be there before the click.
  await context.setOffline(true)
  await link.click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'FoodPool' }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Why I built it' }),
  ).toBeVisible()
})
