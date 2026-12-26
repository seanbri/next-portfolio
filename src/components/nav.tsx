'use client'

import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import {
  type FocusEvent,
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { SectionLink } from './section-link'
import { profile } from '@/content/profile'
import { useTwinTrigger } from './twin/twin-provider'
import { AccentDot } from './ui/accent-dot'
import { Glass } from './ui/glass'
import { Monogram } from './ui/monogram'

const itemStyle =
  'flex min-h-8 items-center gap-1.5 rounded-full px-4 whitespace-nowrap text-paper/80 transition-colors duration-300 hover:bg-white/6 hover:text-paper aria-[current]:text-paper aria-[current]:underline aria-[current]:underline-offset-[6px] pointer-coarse:min-h-11'

export function Nav() {
  // While a page for an unknown address is rendered, its path is not known yet.
  return (
    <Suspense fallback={<NavBar />}>
      <NavBarWithPath />
    </Suspense>
  )
}

const NavBarWithPath = () => <NavBar pathname={usePathname()} />

function NavBar({ pathname }: { pathname?: string }) {
  const t = useTranslations('nav')
  const [menuOpen, setMenuOpen] = useState(false)
  const menuId = useId()
  const menuRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const twinTrigger = useTwinTrigger()

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  function closeWhenFocusLeaves(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget
    if (next && !event.currentTarget.contains(next)) setMenuOpen(false)
  }

  return (
    <header
      className="enter-bar @container pointer-events-none fixed inset-x-0 top-4 z-50 px-3 md:top-5"
      style={{ '--enter-delay': '0.15s' } as React.CSSProperties}
    >
      {/*
        One pane for bar and menu: opening it widens the bar to the edges and unfolds the links.
        From 38rem all links fit into the bar. That is measured in the page's own text size, so
        large text gets the menu.
      */}
      <div
        ref={menuRef}
        onBlur={closeWhenFocusLeaves}
        className={`ease-unfold still:transition-none pointer-events-auto mx-auto transition-[width] duration-500 @min-[38rem]:w-fit ${menuOpen ? 'w-full' : 'w-52'}`}
      >
        <Glass
          as="nav"
          floating
          aria-label={t('label')}
          className={`rounded-[28px] p-1.5 text-[0.8125rem] ${menuOpen ? '[--tint:rgb(9_12_5/0.94)]' : ''}`}
        >
          {/* "Ask AI" is in the middle of the small bar, and moves next to the close button when the menu opens. */}
          <div
            className={`ease-unfold still:transition-none grid items-center gap-1 transition-[grid-template-columns] duration-500 @min-[38rem]:flex ${menuOpen ? 'grid-cols-[1fr_auto_0fr]' : 'grid-cols-[1fr_auto_1fr]'}`}
          >
            <SectionLink
              section="top"
              onNavigate={() => setMenuOpen(false)}
              className="justify-self-start rounded-full pointer-coarse:p-1.5"
            >
              <Monogram size="sm" />
              <span className="sr-only">
                {t(pathname === '/' ? 'backToTop' : 'home', {
                  initials: profile.initials,
                })}
              </span>
            </SectionLink>
            <ul className="hidden items-center gap-1 @min-[38rem]:flex">
              <NavLinks pathname={pathname} className={itemStyle} />
            </ul>
            <button type="button" {...twinTrigger} className={itemStyle}>
              <AccentDot />
              {t('askTwin')}
            </button>
            <button
              ref={menuButtonRef}
              type="button"
              aria-label={t('menu')}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((open) => !open)}
              className="text-paper/80 hover:text-paper flex size-11 items-center justify-center justify-self-end rounded-full transition-colors hover:bg-white/6 @min-[38rem]:hidden"
            >
              <MenuIcon open={menuOpen} />
            </button>
          </div>

          {/* Visible at once when it opens, so that Tab reaches the links; hidden only after it has closed. */}
          <div
            id={menuId}
            className={`ease-unfold still:transition-none grid duration-500 @min-[38rem]:hidden ${menuOpen ? 'grid-rows-[1fr] transition-[grid-template-rows]' : 'invisible grid-rows-[0fr] transition-[grid-template-rows,visibility]'}`}
          >
            <ul className="min-h-0 overflow-hidden">
              <NavLinks
                pathname={pathname}
                onNavigate={() => setMenuOpen(false)}
                className={`${itemStyle} min-h-12 text-[1.0625rem] first-of-type:mt-1`}
              />
            </ul>
          </div>
        </Glass>
      </div>
    </header>
  )
}

/** Two lines that turn into a cross. */
function MenuIcon({ open }: { open: boolean }) {
  const line =
    'absolute left-0 h-[1.5px] w-full rounded-full bg-current transition-transform duration-500 ease-unfold still:transition-none'
  return (
    <span aria-hidden className="relative block h-[8.5px] w-4.5">
      <span
        className={`${line} top-0 ${open ? 'translate-y-[3.5px] rotate-45' : ''}`}
      />
      <span
        className={`${line} bottom-0 ${open ? 'translate-y-[-3.5px] -rotate-45' : ''}`}
      />
    </span>
  )
}

function NavLinks({
  pathname,
  onNavigate,
  className,
}: {
  pathname?: string
  onNavigate?: () => void
  className: string
}) {
  const t = useTranslations('nav')
  const sections = ['journey', 'projects', 'contact'] as const
  return sections.map((section) => (
    <li key={section}>
      <SectionLink
        section={section}
        // A project's page belongs to the projects.
        aria-current={
          (section === 'projects' && pathname?.startsWith('/projects/')) ||
          undefined
        }
        onNavigate={onNavigate}
        className={className}
      >
        {t(section)}
      </SectionLink>
    </li>
  ))
}
