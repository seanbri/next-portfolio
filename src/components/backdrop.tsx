import { Silk } from './silk'

/**
 * The page background: near-black, with the silk showing only as a faint green sheen at the top.
 * It gives the glass something to catch without competing with the content.
 */
export function Backdrop() {
  return (
    <div aria-hidden className="bg-ink pointer-events-none fixed inset-0 -z-10">
      <Silk />
    </div>
  )
}
