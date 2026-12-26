import { checkRateLimit } from '@vercel/firewall'

/** The ID of the rate limit rule in the Vercel Firewall. The rule holds the numbers used on Vercel. */
const RULE_ID = 'twin-chat'
const MAX_REQUESTS = 20
const WINDOW_MS = 10 * 60 * 1000

/**
 * Counts this request and tells whether its visitor has sent too many. Every answer costs money.
 *
 * On Vercel, many instances serve the site at once and only the firewall sees them all. Anywhere
 * else one process serves it, so counting in memory is exact. That is also the fallback when the
 * firewall can't be asked, which slows abuse down but does not stop it.
 */
export async function isRateLimited(request: Request) {
  if (process.env.VERCEL) {
    try {
      const { rateLimited, error } = await checkRateLimit(RULE_ID, {
        request,
        timeout: 1500,
      })
      if (!error) return rateLimited
      if (error === 'blocked') return true
      console.error(`[twin] firewall rule "${RULE_ID}" is missing`)
    } catch (error) {
      console.error('[twin] firewall check failed', error)
    }
  }
  return countInMemory(visitorIp(request))
}

const visitorIp = (request: Request) =>
  request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'

const windows = new Map<string, { startedAt: number; requests: number }>()

function countInMemory(visitor: string) {
  const now = Date.now()
  for (const [key, { startedAt }] of windows)
    if (now - startedAt > WINDOW_MS) windows.delete(key)

  const current = windows.get(visitor) ?? { startedAt: now, requests: 0 }
  current.requests += 1
  windows.set(visitor, current)
  return current.requests > MAX_REQUESTS
}
