'use client'

import {
  type ComponentPropsWithoutRef,
  type ElementType,
  type PointerEvent,
  useRef,
} from 'react'

type GlassProps<T extends ElementType> = {
  as?: T
  /** For buttons and links: reacts to hover and press. */
  interactive?: boolean
  /** For glass that content scrolls beneath: a darker pane keeps its text readable. */
  floating?: boolean
} & ComponentPropsWithoutRef<T>

/** Frosted glass surface whose highlight follows the mouse. */
export function Glass<T extends ElementType = 'div'>({
  as,
  interactive = false,
  floating = false,
  className = '',
  ...rest
}: GlassProps<T>) {
  const Component: ElementType = as ?? 'div'
  const frame = useRef(0)

  function moveHighlight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return
    const { currentTarget: pane, clientX, clientY } = event
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const rect = pane.getBoundingClientRect()
      pane.style.setProperty('--x', `${clientX - rect.left}px`)
      pane.style.setProperty('--y', `${clientY - rect.top}px`)
    })
  }

  return (
    <Component
      className={`glass ${interactive ? 'glass-interactive' : ''} ${floating ? 'glass-floating' : ''} ${className}`}
      onPointerMove={moveHighlight}
      {...rest}
    />
  )
}
