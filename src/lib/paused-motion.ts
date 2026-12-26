import { useSyncExternalStore } from 'react'
import { STORAGE_KEY } from './paused-motion-script'

/*
 * Whether the visitor paused motion. `data-motion` on <html> is the live value, so that CSS can
 * use it too; localStorage only carries it over to the next visit.
 */
const CHANGE_EVENT = 'motionchange'

const isPaused = () => document.documentElement.dataset.motion === 'paused'

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => window.removeEventListener(CHANGE_EVENT, onChange)
}

export function setPausedMotion(paused: boolean) {
  if (paused) document.documentElement.dataset.motion = 'paused'
  else delete document.documentElement.dataset.motion
  try {
    if (paused) localStorage.setItem(STORAGE_KEY, 'paused')
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage is blocked: the choice then lasts until the page is reloaded.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export const usePausedMotion = () =>
  useSyncExternalStore(subscribe, isPaused, () => false)
