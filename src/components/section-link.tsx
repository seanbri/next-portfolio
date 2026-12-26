'use client'

import { useReducedMotionConfig } from 'motion/react'
import Link from 'next/link'
import type { ComponentPropsWithoutRef } from 'react'

type SectionLinkProps = {
  section: 'top' | 'journey' | 'projects' | 'contact'
  onNavigate?: () => void
} & Omit<ComponentPropsWithoutRef<typeof Link>, 'href' | 'onNavigate'>

/** Leads to a section of the home page from any page, and scrolls there smoothly on the home page itself. */
export function SectionLink({
  section,
  onNavigate,
  ...rest
}: SectionLinkProps) {
  const still = useReducedMotionConfig()
  const hash = section === 'top' ? '' : `#${section}`

  function scrollToSection() {
    const target = document.getElementById(section)
    if (!target) return
    history.pushState(null, '', `/${hash}`)
    target.scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
    // As with a plain anchor, the keyboard continues from here.
    target.focus({ preventScroll: true })
  }

  return (
    <Link
      href={`/${hash}`}
      onNavigate={(event) => {
        onNavigate?.()
        if (window.location.pathname !== '/') return
        event.preventDefault()
        // Wait for what onNavigate closes: a closing twin panel still blocks scrolling and focus.
        requestAnimationFrame(scrollToSection)
      }}
      {...rest}
    />
  )
}
