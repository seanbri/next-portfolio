import { type ReactNode, type Ref, useId } from 'react'

/*
 * The artwork is five layers cut from one illustration (public/mila), all on the same
 * 1080 × 1600 canvas, so they stack without offsets. Each moving part overlaps its parent with
 * a feathered edge, so small rotations never open a seam. A sixth layer holds the eyelid skin.
 */
const WIDTH = 118
const CANVAS = { width: 1080, height: 1600 }
const VIEWBOX = { x: 20, y: 10, width: 1050, height: 1590 }

export function Layer({
  name,
  clipPath,
}: {
  name: 'body' | 'head' | 'earL' | 'earR' | 'tail' | 'lids'
  clipPath?: string
}) {
  return <image href={`/mila/${name}.webp`} {...CANVAS} clipPath={clipPath} />
}

/** The drawing area with the shadow she sits on. Without children it only keeps her place. */
export function MilaCanvas({
  ref,
  children,
}: {
  ref?: Ref<SVGSVGElement>
  children?: ReactNode
}) {
  const shadowId = useId()
  const { x, y, width, height } = VIEWBOX
  return (
    <svg
      ref={ref}
      aria-hidden
      focusable="false"
      width={WIDTH}
      height={(WIDTH * height) / width}
      viewBox={`${x} ${y} ${width} ${height}`}
      style={{ overflow: 'visible' }}
    >
      <filter id={shadowId} x="-20%" y="-200%" width="140%" height="500%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
      <ellipse
        cx="470"
        cy="1560"
        rx="400"
        ry="22"
        opacity="0.6"
        filter={`url(#${shadowId})`}
      />
      {children}
    </svg>
  )
}

export function StillMila() {
  return (
    <MilaCanvas>
      <Layer name="tail" />
      <Layer name="body" />
      <Layer name="head" />
      <Layer name="earL" />
      <Layer name="earR" />
    </MilaCanvas>
  )
}
