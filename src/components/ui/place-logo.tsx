import Image, { type StaticImageData } from 'next/image'
import bauhausLogo from '@/assets/logos/bauhaus.svg'
import trierLogo from '@/assets/logos/uni-trier.svg'
import type { Place } from '@/content/career'

/** The circle has the colour of the logo, mixed into the dark page. */
const logos: Record<Place['logo'], { src: StaticImageData; circle: string }> = {
  bauhaus: { src: bauhausLogo, circle: 'bg-[#e23828]/18' },
  trier: { src: trierLogo, circle: 'bg-[#007ac5]/22' },
}

/** The logo of an employer or university in a circle. Decorative: its name belongs next to it. */
export function PlaceLogo({ logo }: { logo: Place['logo'] }) {
  const { src, circle } = logos[logo]
  return (
    <span
      className={`flex size-10 shrink-0 items-center justify-center rounded-full ${circle}`}
    >
      <Image src={src} alt="" className="h-5 w-auto" />
    </span>
  )
}
