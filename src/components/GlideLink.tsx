'use client'
// A link to another section of the page that glides there. Without JavaScript it is still a normal link.
import type { ReactNode } from 'react'
import { glideTo } from './fly'

type Props = { to: string; className?: string; children: ReactNode }

/** Takes the reader to the element with this id, so that they see where they go. */
export function GlideLink({ to, className, children }: Props) {
  return (
    <a
      className={className}
      href={`#${to}`}
      onClick={(event) => {
        // A click that opens another tab stays with the browser.
        if (event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        // The address changes at the end, so that the Back button and the keyboard know the place.
        glideTo(document.getElementById(to)!, () => (location.hash = to))
      }}
    >
      {children}
    </a>
  )
}
