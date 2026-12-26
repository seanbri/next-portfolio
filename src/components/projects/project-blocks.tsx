import Image from 'next/image'
import type { ProjectBlock } from '@/content/projects'
import { ScreenTour } from './screen-tour'

export function ProjectBlocks({ blocks }: { blocks: ProjectBlock[] }) {
  return blocks.map((block, i) => <Block key={i} block={block} />)
}

function Block({ block }: { block: ProjectBlock }) {
  switch (block.type) {
    case 'text':
      return (
        <section className={proseStyle}>
          <Heading>{block.heading}</Heading>
          <p>{block.text}</p>
        </section>
      )
    case 'list':
      return (
        <section className={proseStyle}>
          <Heading>{block.heading}</Heading>
          <ul className="marker:text-faint list-disc space-y-2.5 pl-5">
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )
    case 'tools':
      return (
        <section>
          <Heading>{block.heading}</Heading>
          <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-4">
            {block.items.map(({ name, text, icon }) => (
              <li key={name}>
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  fillRule="evenodd"
                  className="size-8"
                >
                  <path d={icon} />
                </svg>
                <h3 className="mt-4 text-[0.9375rem] font-medium">{name}</h3>
                <p className="text-muted mt-1 text-[0.8125rem] leading-relaxed text-pretty">
                  {text}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )
    case 'image':
      return (
        <figure>
          {/* Portrait images, such as phone screens, keep their own width. */}
          <Image
            src={block.src}
            alt={block.alt}
            sizes="(min-width: 44rem) 40rem, 92vw"
            className="mx-auto h-auto max-h-128 w-auto max-w-full rounded-[20px]"
          />
          {block.caption && (
            <figcaption className="text-muted mt-4 text-center text-sm">
              {block.caption}
            </figcaption>
          )}
        </figure>
      )
    case 'screens':
      return (
        <section>
          <div className={proseStyle}>
            <Heading>{block.heading}</Heading>
            {block.text && <p>{block.text}</p>}
          </div>
          <ScreenTour screens={block.screens} />
        </section>
      )
    default:
      return block satisfies never
  }
}

const proseStyle = 'leading-relaxed text-paper/80'

const Heading = ({ children }: { children?: string }) =>
  children && (
    <h2 className="text-paper mb-3 text-[1.125rem] leading-snug font-medium tracking-[-0.01em]">
      {children}
    </h2>
  )
