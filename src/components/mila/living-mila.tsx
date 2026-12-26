'use client'

import {
  animate,
  useInView,
  useMotionValue,
  useReducedMotionConfig,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useCallback, useEffect, useId, useRef, type RefObject } from 'react'
import { Layer, MilaCanvas } from './artwork'

/** Where each part turns, and where her eyes are, on the canvas of the artwork. */
const PIVOT = {
  head: [310, 700],
  earL: [200, 290], // the upright ear
  earR: [492, 330], // the folded ear
  tail: [792, 1370],
  seat: [540, 1560],
} as const
const EYES = [
  { cx: 235, cy: 386, rx: 34, ry: 29, rot: 20 },
  { cx: 415, cy: 428, rx: 37, ry: 30, rot: 6 },
] as const

const SMOOTH = [0.45, 0, 0.55, 1] as const
const rand = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Mila as she lives on the page. Her behaviour is deliberately sparse: she breathes, blinks, and
 * every so often twitches an ear, tilts her head or swishes her tail. She looks towards the
 * pointer, pricks her ears when she first comes into view, and hops happily each time `pets`
 * goes up. Off screen she rests; with reduced or paused motion she sits still.
 */
export function LivingMila({ pets }: { pets: number }) {
  const id = useId().replace(/:/g, '')
  const reduce = useReducedMotionConfig()
  const rootRef = useRef<SVGSVGElement>(null)
  const awake = useInView(rootRef) && !reduce
  const noticed = useInView(rootRef, { once: true, amount: 0.8 })

  const breath = useMotionValue(0)
  const hop = useMotionValue(0)
  const tilt = useMotionValue(0)
  const earL = useMotionValue(0)
  const earR = useMotionValue(0)
  const tail = useMotionValue(0)
  const lids = [
    { upper: useMotionValue(0), lower: useMotionValue(0) },
    { upper: useMotionValue(0), lower: useMotionValue(0) },
  ]
  const lookR = useSpring(0, { stiffness: 40, damping: 14 })
  const lookX = useSpring(0, { stiffness: 40, damping: 14 })
  const lookY = useSpring(0, { stiffness: 40, damping: 14 })

  // While she is in the middle of a reaction, idle habits wait their turn.
  const acting = useRef(false)

  const figureT = useTransform([hop, breath], ([h, b]: number[]) => {
    const [x, y] = PIVOT.seat
    return `translate(0 ${h}) translate(${x} ${y}) scale(1 ${1 + b * 0.007}) translate(${-x} ${-y})`
  })
  const headT = useTransform(
    [tilt, lookR, lookX, lookY, breath],
    ([t, r, x, y, b]: number[]) => {
      const [px, py] = PIVOT.head
      return `translate(${x} ${y - b * 3}) rotate(${t + r} ${px} ${py})`
    },
  )
  const earLT = useTransform(
    earL,
    (a) => `rotate(${a} ${PIVOT.earL[0]} ${PIVOT.earL[1]})`,
  )
  const earRT = useTransform(
    earR,
    (a) => `rotate(${a} ${PIVOT.earR[0]} ${PIVOT.earR[1]})`,
  )
  const tailT = useTransform(
    tail,
    (a) => `rotate(${a} ${PIVOT.tail[0]} ${PIVOT.tail[1]})`,
  )

  const figureRef = useRef<SVGGElement>(null)
  const headRef = useRef<SVGGElement>(null)
  const earLRef = useRef<SVGGElement>(null)
  const earRRef = useRef<SVGGElement>(null)
  const tailRef = useRef<SVGGElement>(null)
  useSvgTransform(figureRef, figureT)
  useSvgTransform(headRef, headT)
  useSvgTransform(earLRef, earLT)
  useSvgTransform(earRRef, earRT)
  useSvgTransform(tailRef, tailT)

  const setEyes = useCallback(
    (upper: number, lower: number, duration: number) =>
      Promise.all(
        lids.flatMap((l) => [
          animate(l.upper, upper, { duration, ease: SMOOTH }),
          animate(l.lower, lower, { duration, ease: SMOOTH }),
        ]),
      ),
    // The motion values are stable for the component's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const wag = useCallback(
    (swings: number, amp: number, duration: number) => {
      const keys = [0]
      for (let i = 0; i < swings; i++)
        keys.push(i % 2 ? -amp * 0.7 : amp, i % 2 ? amp * 0.2 : -amp * 0.6)
      keys.push(0)
      return animate(tail, keys, { duration, ease: 'easeInOut' })
    },
    [tail],
  )

  // One reaction at a time; the idle loop skips its turn while one runs.
  const act = useCallback(
    async (run: () => unknown) => {
      if (!awake || acting.current) return
      acting.current = true
      try {
        await run()
      } finally {
        acting.current = false
      }
    },
    [awake],
  )

  const perk = useCallback(
    () =>
      act(() =>
        Promise.all([
          animate(earL, [0, -6, 1, 0], { duration: 0.9, ease: SMOOTH }),
          animate(earR, [0, -10, -10, 0], {
            duration: 1.6,
            ease: SMOOTH,
            times: [0, 0.2, 0.7, 1],
          }),
          animate(tilt, [0, 4, 4, 0], {
            duration: 1.8,
            ease: SMOOTH,
            times: [0, 0.25, 0.7, 1],
          }),
        ]),
      ),
    [act, earL, earR, tilt],
  )

  const pet = useCallback(
    () =>
      act(async () => {
        await Promise.all([
          setEyes(1, 0.2, 0.25),
          animate(hop, [0, -16, 0, -5, 0], {
            duration: 0.75,
            ease: 'easeOut',
            times: [0, 0.3, 0.6, 0.8, 1],
          }),
          animate(earL, -9, { duration: 0.3, ease: SMOOTH }),
          animate(earR, 9, { duration: 0.3, ease: SMOOTH }),
          animate(tilt, -5, { duration: 0.4, ease: SMOOTH }),
          wag(4, 9, 1.4),
        ])
        await Promise.all([
          setEyes(0, 0, 0.45),
          animate(earL, 0, { duration: 0.7, ease: SMOOTH }),
          animate(earR, 0, { duration: 0.7, ease: SMOOTH }),
          animate(tilt, 0, { duration: 0.8, ease: SMOOTH }),
        ])
      }),
    [act, setEyes, hop, earL, earR, tilt, wag],
  )

  // Breathing: very slow and barely there.
  useEffect(() => {
    if (!awake) return
    const c = animate(breath, [0, 1, 0], {
      duration: 4.8,
      ease: SMOOTH,
      repeat: Infinity,
    })
    return () => c.stop()
  }, [awake, breath])

  // Blinking, at a relaxed and slightly irregular pace.
  useEffect(() => {
    if (!awake) return
    let timer: ReturnType<typeof setTimeout>
    let stopped = false
    const blinkOnce = () =>
      Promise.all(
        lids.map((l) =>
          animate(l.upper, [l.upper.get(), 1, l.upper.get()], {
            duration: 0.22,
            ease: 'easeInOut',
          }),
        ),
      )
    const schedule = () => {
      timer = setTimeout(
        async () => {
          if (!acting.current) {
            await blinkOnce()
            if (Math.random() < 0.15) await blinkOnce()
          }
          if (!stopped) schedule()
        },
        rand(3200, 7600),
      )
    }
    schedule()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [awake])

  // Idle habits: now and then an ear twitch, a flop of the folded ear, a curious tilt or a swish.
  useEffect(() => {
    if (!awake) return
    let timer: ReturnType<typeof setTimeout>
    let last = ''
    const habits: Record<string, () => unknown> = {
      twitch: () =>
        animate(earL, [0, -7, 0, -4, 0], { duration: 0.55, ease: 'easeInOut' }),
      flop: () => animate(earR, [0, -9, 2, 0], { duration: 1.3, ease: SMOOTH }),
      tilt: () => {
        const side = Math.random() < 0.7 ? 1 : -1
        return animate(tilt, [0, 6 * side, 6 * side, 0], {
          duration: 2.8,
          ease: SMOOTH,
          times: [0, 0.25, 0.72, 1],
        })
      },
      swish: () => wag(1, 5, 1.2),
    }
    const schedule = (delay: number) => {
      timer = setTimeout(() => {
        const options = Object.keys(habits).filter((k) => k !== last)
        last = options[Math.floor(Math.random() * options.length)]
        void act(habits[last])
        schedule(rand(8000, 16000))
      }, delay)
    }
    schedule(rand(5000, 10000))
    return () => clearTimeout(timer)
  }, [awake, act, earL, earR, tilt, wag])

  // Looking towards the pointer, with a soft, lazy follow.
  useEffect(() => {
    if (!awake) return
    const onMove = (event: PointerEvent) => {
      const el = rootRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width * 0.45)
      const dy = event.clientY - (rect.top + rect.height * 0.25)
      const nx = Math.max(-1, Math.min(1, dx / 520))
      const ny = Math.max(-1, Math.min(1, dy / 520))
      lookR.set(nx * 3.5)
      lookX.set(nx * 9)
      lookY.set(ny * 7)
    }
    const onLeave = () => {
      lookR.set(0)
      lookX.set(0)
      lookY.set(0)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [awake, lookR, lookX, lookY])

  // Pricking her ears once, when she is first noticed.
  useEffect(() => {
    if (noticed) void perk()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noticed])

  // Pausing motion in the middle of a move: back to sitting still.
  useEffect(() => {
    if (!reduce) return
    const values = [
      breath,
      hop,
      tilt,
      earL,
      earR,
      tail,
      ...lids.flatMap((l) => [l.upper, l.lower]),
    ]
    for (const value of values) value.jump(0)
    for (const look of [lookR, lookX, lookY]) look.jump(0)
    // The motion values are stable for the component's lifetime.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce])

  useEffect(() => {
    if (pets > 0) void pet()
    // Only when she is petted, not when `pet` changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pets])

  return (
    <MilaCanvas ref={rootRef}>
      <g ref={figureRef}>
        <g ref={tailRef}>
          <Layer name="tail" />
        </g>
        <Layer name="body" />
        <g ref={headRef}>
          <Layer name="head" />
          {EYES.map((eye, i) => (
            <Lids
              key={i}
              eye={eye}
              upper={lids[i].upper}
              lower={lids[i].lower}
              clipId={`${id}-lid${i}`}
            />
          ))}
          <g ref={earLRef}>
            <Layer name="earL" />
          </g>
          <g ref={earRRef}>
            <Layer name="earR" />
          </g>
        </g>
      </g>
    </MilaCanvas>
  )
}

/**
 * Eyelids. Their skin is the fur around each eye, painted in (public/mila/lids.webp), so a closed
 * eye blends into the face. The upper lid comes down for a blink and closes into a soft curve;
 * the lower lid rising a little softens the closed eyes into a contented curve.
 */
function Lids({
  eye,
  upper,
  lower,
  clipId,
}: {
  eye: (typeof EYES)[number]
  upper: MotionValue<number>
  lower: MotionValue<number>
  clipId: string
}) {
  const { cx, cy, rx, ry, rot } = eye
  const k = ry * 0.42 // how far a lid edge bows
  const span = rx + 14
  const travel = 2 * ry + 14 + k
  const place = (y: number) =>
    `translate(${cx} ${cy}) rotate(${rot}) translate(0 ${y})`
  const upperT = useTransform(upper, (t) => place(-ry - 10 - k + t * travel))
  const lowerT = useTransform(lower, (t) => place(ry + 10 + k - t * travel))
  const upperClip = useRef<SVGPathElement>(null)
  const lowerClip = useRef<SVGPathElement>(null)
  const lash = useRef<SVGPathElement>(null)
  const crease = useRef<SVGPathElement>(null)
  useSvgTransform(upperClip, upperT)
  useSvgTransform(lash, upperT)
  useSvgTransform(lowerClip, lowerT)
  useSvgTransform(crease, lowerT)
  useSvgAttr(lash, 'opacity', useTransform(upper, [0, 0.15], [0, 1]))
  useSvgAttr(crease, 'opacity', useTransform(lower, [0, 0.25], [0, 0.55]))
  return (
    <>
      <clipPath id={clipId}>
        <path
          ref={upperClip}
          d={`M${-span} ${-3 * ry} H${span} V0 Q0 ${2 * k} ${-span} 0 Z`}
        />
        <path
          ref={lowerClip}
          d={`M${-span} ${3 * ry} H${span} V0 Q0 ${-2 * k} ${-span} 0 Z`}
        />
      </clipPath>
      <Layer name="lids" clipPath={`url(#${clipId})`} />
      <path
        ref={lash}
        d={`M${-rx * 0.92} ${k * 0.2} Q0 ${2 * k * 0.95} ${rx * 0.92} ${k * 0.2}`}
        fill="none"
        stroke="#2e1b0f"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0"
      />
      <path
        ref={crease}
        d={`M${-rx * 0.7} ${-k * 0.15} Q0 ${-2 * k * 0.9} ${rx * 0.7} ${-k * 0.15}`}
        fill="none"
        stroke="#5a3a22"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0"
      />
    </>
  )
}

/** Mirrors a motion value into an SVG `transform` attribute (explicit pivots, no CSS origin quirks). */
function useSvgTransform(
  ref: RefObject<SVGElement | null>,
  value: MotionValue<string>,
) {
  useSvgAttr(ref, 'transform', value)
}

function useSvgAttr<T extends string | number>(
  ref: RefObject<SVGElement | null>,
  name: string,
  value: MotionValue<T>,
) {
  useEffect(() => {
    const apply = (v: T) => ref.current?.setAttribute(name, String(v))
    apply(value.get())
    return value.on('change', apply)
  }, [ref, name, value])
}
