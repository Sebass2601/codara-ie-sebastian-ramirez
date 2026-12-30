// The frame of every page: language, browser title, font and colours. It must not hold any content.
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
// The font is served by the app, so a visitor's browser never contacts a font company.
import '@fontsource-variable/inter'
import './globals.css'

export const metadata: Metadata = {
  title: 'Source guard',
  description: 'A small demo: is the information complete, right, unchanged and still there?',
}

/** Wraps every page of the app. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
