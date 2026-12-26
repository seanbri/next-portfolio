import { toolIcons } from '@/assets/logos/tool-icons'

/** Tools with their logos, in one quiet colour so that they support the text instead of competing with it. */
export function Tools({ names }: { names: string[] }) {
  return (
    <ul className="text-muted flex flex-wrap gap-x-4 gap-y-2 text-[0.8125rem]">
      {names.map((name) => (
        <li key={name} className="flex items-center gap-1.5 whitespace-nowrap">
          {toolIcons[name] && (
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-4 shrink-0"
            >
              <path d={toolIcons[name]} />
            </svg>
          )}
          {name}
        </li>
      ))}
    </ul>
  )
}
