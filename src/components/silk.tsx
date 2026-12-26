'use client'

import { useReducedMotionConfig } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { type SilkAnimation, startSilk } from '@/lib/silk'

/**
 * The slow green silk. Until its first frame, and wherever it cannot or should not run, a still
 * glow in the same colours takes its place.
 */
export function Silk() {
  const still = Boolean(useReducedMotionConfig())
  const hostRef = useRef<HTMLDivElement>(null)
  const silkRef = useRef<SilkAnimation>(undefined)
  const [drawn, setDrawn] = useState(false)

  // Starts once, the first time motion is allowed and the page is idle.
  useEffect(() => {
    const host = hostRef.current
    if (still || silkRef.current || !host) return
    return whenIdle(() => {
      silkRef.current = startSilk(host, setDrawn)
    })
  }, [still])

  // Pausing later stops on the current frame instead of going back to the glow.
  useEffect(() => {
    if (still) silkRef.current?.pause()
    else silkRef.current?.resume()
  }, [still])

  useEffect(
    () => () => {
      silkRef.current?.destroy()
      silkRef.current = undefined
    },
    [],
  )

  // The two opacities always add up to one while they swap, so the greens never pile up.
  return (
    <>
      <div
        className={`absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgb(83_120_52/0.35),transparent_75%)] transition-opacity duration-1000 ease-linear ${drawn ? 'opacity-0' : ''}`}
      />
      <div className="absolute inset-0 mask-[radial-gradient(ellipse_75%_50%_at_50%_0%,#000_5%,transparent_72%)] opacity-40">
        <div
          ref={hostRef}
          className={`size-full transition-opacity duration-1000 ease-linear ${drawn ? '' : 'opacity-0'}`}
        />
      </div>
    </>
  )
}

/** Runs `start` once the page has loaded and is idle. Returns a function that cancels it. */
function whenIdle(start: () => void) {
  let cancelIdle = () => {}
  const waitForIdle = () => {
    // Safari has no requestIdleCallback.
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(start, { timeout: 3000 })
      cancelIdle = () => cancelIdleCallback(id)
    } else {
      const id = setTimeout(start, 600)
      cancelIdle = () => clearTimeout(id)
    }
  }
  if (document.readyState === 'complete') waitForIdle()
  else window.addEventListener('load', waitForIdle, { once: true })
  return () => {
    window.removeEventListener('load', waitForIdle)
    cancelIdle()
  }
}
