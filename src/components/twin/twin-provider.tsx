'use client'

import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import {
  createContext,
  type MouseEvent,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { TwinLauncher } from './twin-launcher'

// The chat is far larger than the rest of the page, so it is loaded when somebody wants it.
const loadPanel = () => import('./twin-panel').then((m) => m.TwinPanel)
const TwinPanel = dynamic(loadPanel, { ssr: false })

type Twin = {
  open: boolean
  openTwin: (trigger: HTMLElement) => void
}

const TwinContext = createContext<Twin | null>(null)

export function useTwin() {
  const twin = useContext(TwinContext)
  if (!twin) throw new Error('useTwin must be used inside <TwinProvider>')
  return twin
}

/** Props that make any button open the twin. Hover and focus already load the chat. */
export function useTwinTrigger() {
  const { openTwin } = useTwin()
  const preload = () => void loadPanel().catch(() => {})
  return {
    onPointerEnter: preload,
    onFocus: preload,
    onClick: (event: MouseEvent<HTMLElement>) => openTwin(event.currentTarget),
  }
}

/**
 * Holds the page and the twin's panel. While the panel is open, the page is inert: neither focus
 * nor screen readers can reach it. Once opened, the panel stays mounted and keeps its conversation
 * when it is closed and when the visitor changes pages.
 */
export function TwinProvider({ children }: { children: ReactNode }) {
  const t = useTranslations('twin.notice')
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [notice, setNotice] = useState<'opening' | 'failed'>()
  const returnFocusTo = useRef<HTMLElement | null>(null)

  const twin = useMemo(
    () => ({
      open,
      async openTwin(trigger: HTMLElement) {
        const slow = setTimeout(() => setNotice('opening'), 400)
        try {
          await loadPanel()
          returnFocusTo.current = trigger
          setLoaded(true)
          setOpen(true)
          setNotice(undefined)
        } catch {
          setNotice('failed')
        } finally {
          clearTimeout(slow)
        }
      },
    }),
    [open],
  )

  // Runs after the page has stopped being inert, so it can take the focus again.
  useEffect(() => {
    const trigger = returnFocusTo.current
    if (open || !trigger) return
    returnFocusTo.current = null
    trigger.focus({ preventScroll: true })
    // The trigger is gone if the visitor followed a link to another page.
    if (document.activeElement !== trigger)
      document.getElementById('content')?.focus({ preventScroll: true })
  }, [open])

  return (
    <TwinContext value={twin}>
      <div inert={open}>
        {children}
        <TwinLauncher />
      </div>
      {loaded && <TwinPanel open={open} onClose={() => setOpen(false)} />}
      <p
        role="status"
        className="bg-panel fixed inset-x-5 bottom-5 z-60 mx-auto w-fit rounded-full px-5 py-3 text-sm empty:hidden"
      >
        {notice && t(notice)}
      </p>
    </TwinContext>
  )
}
