'use client'

import { useReducedMotionConfig } from 'motion/react'
import { getImageProps } from 'next/image'
import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState } from 'react'
import type { ProjectScreen } from '@/content/projects'

/**
 * The screens of an app in a row to swipe through, with tabs like the app's own menu above it.
 * The tabs do not fit on a phone, which gets arrows and dots below the row instead.
 * The row is a plain scroll area, so it also works by touch, trackpad and without JavaScript.
 */
export function ScreenTour({ screens }: { screens: ProjectScreen[] }) {
  const t = useTranslations('ui.screens')
  const still = useReducedMotionConfig()
  const row = useRef<HTMLUListElement>(null)
  const [current, setCurrent] = useState(0)
  const [opened, setOpened] = useState<ProjectScreen>()

  function show(index: number) {
    const slide = row.current?.children[index]
    if (!row.current || !(slide instanceof HTMLElement)) return
    row.current.scrollTo({
      left:
        slide.offsetLeft - (row.current.clientWidth - slide.offsetWidth) / 2,
      behavior: still ? 'instant' : 'smooth',
    })
  }

  /** The current screen is the one closest to the middle, however the visitor got there. */
  function followScroll() {
    if (!row.current) return
    const middle = row.current.scrollLeft + row.current.clientWidth / 2
    const distances = [...row.current.children].map((slide) =>
      slide instanceof HTMLElement
        ? Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle)
        : Infinity,
    )
    setCurrent(distances.indexOf(Math.min(...distances)))
  }

  return (
    <>
      <div
        role="group"
        aria-label={t('label')}
        className="mx-auto mt-7 hidden w-fit gap-1 rounded-full bg-white/5 p-1 sm:flex noscript:hidden"
      >
        {screens.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-current={i === current}
            onClick={() => show(i)}
            className="text-muted hover:text-paper aria-current:text-paper min-h-11 rounded-full px-4 text-sm transition-colors duration-300 aria-current:bg-white/12"
          >
            {name}
          </button>
        ))}
      </div>

      <ul
        ref={row}
        onScroll={followScroll}
        className="relative left-1/2 mt-6 flex w-screen -translate-x-1/2 snap-x snap-mandatory scrollbar-none gap-4 overflow-x-auto overscroll-x-contain px-[16vw] py-2 sm:px-[max(7vw,calc(50vw-30rem))] md:gap-8"
      >
        {screens.map((screen, i) => (
          <li
            key={screen.name}
            className="w-[68vw] shrink-0 snap-center sm:w-[min(60rem,86vw)]"
          >
            <div
              className={`ease-out-expo relative overflow-hidden rounded-3xl bg-black ring-1 ring-white/10 transition-opacity duration-700 noscript:opacity-100 ${i === current ? '' : 'opacity-35'}`}
            >
              <ScreenPicture
                screen={screen}
                sizes="(min-width: 70rem) 60rem, 86vw"
                className="aspect-1/2 w-full object-cover object-top sm:aspect-video"
              />
              <button
                type="button"
                aria-label={t('open', { name: screen.name })}
                aria-haspopup="dialog"
                onClick={() => (i === current ? setOpened(screen) : show(i))}
                className="absolute inset-0 rounded-[inherit] -outline-offset-4 noscript:hidden"
              />
            </div>
            <h3 className="mt-5 text-center text-[0.9375rem] font-medium">
              {screen.name}
            </h3>
            <p className="text-muted mx-auto mt-1 max-w-120 text-center text-sm leading-relaxed text-balance">
              {screen.text}
            </p>
          </li>
        ))}
      </ul>

      <div
        role="group"
        aria-label={t('change')}
        className="mt-5 flex items-center justify-center gap-5 sm:hidden noscript:hidden"
      >
        <Arrow
          label={t('previous')}
          path="m15 5-7 7 7 7"
          disabled={current === 0}
          onClick={() => show(current - 1)}
        />
        <span aria-hidden className="flex gap-2">
          {screens.map(({ name }, i) => (
            <span
              key={name}
              className={`ease-out-expo h-1.5 rounded-full transition-[width,background-color] duration-500 ${i === current ? 'bg-paper w-5' : 'w-1.5 bg-white/25'}`}
            />
          ))}
        </span>
        <span aria-live="polite" className="sr-only">
          {t('position', {
            name: screens[current].name,
            current: current + 1,
            total: screens.length,
          })}
        </span>
        <Arrow
          label={t('next')}
          path="m9 5 7 7-7 7"
          disabled={current === screens.length - 1}
          onClick={() => show(current + 1)}
        />
      </div>

      {opened && (
        <FullScreen screen={opened} onClose={() => setOpened(undefined)} />
      )}
    </>
  )
}

/** Stays focusable at the ends, so that the keyboard does not lose its place there. */
function Arrow({
  label,
  path,
  disabled,
  onClick,
}: {
  label: string
  path: string
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className="flex size-11 items-center justify-center rounded-full bg-white/8 transition-[opacity,background-color] duration-300 active:bg-white/16 aria-disabled:opacity-30"
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-5"
      >
        <path d={path} />
      </svg>
    </button>
  )
}

/** The phone or the desktop version of a screen. The phone version is always loaded in full width, so it opens at once. */
function ScreenPicture({
  screen: { desktop, mobile, alt },
  opened = false,
  sizes,
  className,
}: {
  screen: ProjectScreen
  opened?: boolean
  sizes: string
  className: string
}) {
  const { props: phone } = getImageProps({ src: mobile, alt, sizes: '100vw' })
  const { props: image } = getImageProps({
    src: desktop,
    alt,
    sizes,
    className,
    ...(opened && { loading: 'eager', placeholder: 'blur' }),
  })
  return (
    <picture>
      <source
        media="(width < 40rem)"
        srcSet={phone.srcSet}
        sizes={phone.sizes}
        width={phone.width}
        height={phone.height}
      />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- `alt` is part of the props. */}
      <img {...image} />
    </picture>
  )
}

/** One screen from top to bottom. */
function FullScreen({
  screen,
  onClose,
}: {
  screen: ProjectScreen
  onClose: () => void
}) {
  const t = useTranslations('ui.screens')
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => dialog.current?.showModal(), [])

  return (
    <dialog
      ref={dialog}
      aria-label={t('opened', { name: screen.name })}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-auto overscroll-contain bg-black"
    >
      <button
        type="button"
        onClick={() => dialog.current?.close()}
        className="text-paper fixed top-4 right-4 z-10 min-h-11 rounded-full bg-[#26262a] px-5 text-sm font-medium shadow-lg transition-colors hover:bg-[#36363b]"
      >
        {t('close')}
      </button>
      <ScreenPicture
        screen={screen}
        opened
        sizes="(min-width: 90rem) 90rem, 100vw"
        className="mx-auto h-auto w-full max-w-360"
      />
    </dialog>
  )
}
