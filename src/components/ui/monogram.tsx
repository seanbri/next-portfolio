import { profile } from '@/content/profile'

const sizes = {
  sm: 'size-8 text-[0.6875rem]',
  md: 'size-9 text-xs',
}

export function Monogram({ size = 'md' }: { size?: keyof typeof sizes }) {
  return (
    <span
      aria-hidden
      className={`text-ink flex shrink-0 items-center justify-center rounded-full bg-white/90 font-semibold tracking-tight ${sizes[size]}`}
    >
      {profile.initials}
    </span>
  )
}
