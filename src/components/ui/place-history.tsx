import { useTranslations } from 'next-intl'
import type { Place } from '@/content/career'
import { DatedTitle } from './dated-title'
import { PlaceLogo } from './place-logo'
import { Tools } from './tools'

/** An employer or university, with its positions or degree branching off its logo. */
export function PlaceHistory({
  place,
  brief = false,
}: {
  place: Place
  /** Without the notes, for where the text next to it tells the story. */
  brief?: boolean
}) {
  const t = useTranslations('ui')
  return (
    <>
      <div className="flex items-center gap-4">
        <PlaceLogo logo={place.logo} />
        <h3 lang="de" className="font-medium">
          {place.name}
        </h3>
      </div>
      <ol className={`thread ${brief ? 'thread-brief' : ''}`}>
        {place.entries.map(({ title, from, to, note, stack }) => (
          <li key={title} data-current={!to || undefined}>
            <DatedTitle years={`${from} – ${to ?? t('now')}`}>
              <h4 className={`font-medium ${to ? '' : 'text-accent'}`}>
                {title}
              </h4>
            </DatedTitle>
            {note && !brief && (
              <p className="text-paper/75 mt-1.5 max-w-136 text-[0.9375rem] leading-relaxed text-pretty">
                {note}
              </p>
            )}
            {stack && (
              <div className={brief ? 'mt-2.5' : 'mt-4'}>
                <Tools names={stack} />
              </div>
            )}
          </li>
        ))}
      </ol>
    </>
  )
}
