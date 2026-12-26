import { checkRateLimit } from '@vercel/firewall'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { isRateLimited } from './rate-limit'

vi.mock('@vercel/firewall', () => ({ checkRateLimit: vi.fn() }))
const firewall = vi.mocked(checkRateLimit)

let visitor = 0
const newVisitor = () =>
  new Request('https://example.com/api/chat', {
    headers: { 'x-forwarded-for': `10.0.1.${++visitor}` },
  })

/** Whether the visitor is refused after exactly the 20 requests that the fallback allows. */
async function isCountedInMemory() {
  const request = newVisitor()
  for (let i = 0; i < 20; i++) if (await isRateLimited(request)) return false
  return isRateLimited(request)
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  firewall.mockReset()
})

describe('on Vercel', () => {
  beforeEach(() => {
    vi.stubEnv('VERCEL', '1')
  })

  it('refuses a visitor over the limit of the firewall', async () => {
    firewall.mockResolvedValue({ rateLimited: true })
    const request = newVisitor()
    expect(await isRateLimited(request)).toBe(true)
    expect(firewall).toHaveBeenCalledWith(
      'twin-chat',
      expect.objectContaining({ request }),
    )
  })

  it('leaves the counting to the firewall while it answers', async () => {
    firewall.mockResolvedValue({ rateLimited: false })
    const request = newVisitor()
    for (let i = 0; i < 25; i++)
      expect(await isRateLimited(request)).toBe(false)
  })

  it('refuses a visitor the firewall blocks', async () => {
    firewall.mockResolvedValue({ rateLimited: true, error: 'blocked' })
    expect(await isRateLimited(newVisitor())).toBe(true)
  })

  it('counts in memory and logs it when the rule is missing', async () => {
    firewall.mockResolvedValue({ rateLimited: false, error: 'not-found' })
    expect(await isCountedInMemory()).toBe(true)
    expect(console.error).toHaveBeenCalled()
  })

  it('counts in memory and logs it when the firewall can’t be reached', async () => {
    firewall.mockRejectedValue(new Error('timeout'))
    expect(await isCountedInMemory()).toBe(true)
    expect(console.error).toHaveBeenCalled()
  })
})

it('never asks the firewall anywhere else', async () => {
  vi.stubEnv('VERCEL', '')
  expect(await isCountedInMemory()).toBe(true)
  expect(firewall).not.toHaveBeenCalled()
})
