'use client'
// Joins the three parts of the page: what happened to others, the tool, and the story of a client. It must not decide any result.
import { useLayoutEffect, useRef, useState } from 'react'
import type { Contract } from '../engine/types'
import { Background } from './Background'
import { flyFrom, placesOf } from './fly'
import styles from './Journey.module.css'
import type { Plays } from './questions'
import { Story } from './Story'
import { Tool } from './Tool'
import { ToolDetail } from './ToolDetail'

// The tool has two pages: what it is, and how the program works.
type Part = 'background' | 'tool' | 'detail' | 'story'
type Props = { contracts: Contract[]; plays: Plays }

/** The whole story. The same squares travel from one part to the next. */
export function Journey({ contracts, plays }: Props) {
  const [part, setPart] = useState<Part>('background')
  const stage = useRef<HTMLDivElement>(null)
  // Where the squares were before the part changed.
  const leaving = useRef<DOMRect[] | null>(null)

  function go(next: Part) {
    leaving.current = placesOf(stage.current!.querySelectorAll('[data-fly]'))
    setPart(next)
  }

  useLayoutEffect(() => {
    if (!leaving.current || !stage.current) return
    const places = leaving.current
    leaving.current = null
    // The button that was pressed is gone, so the focus goes to the new headline.
    stage.current.querySelector('h1')?.focus({ preventScroll: true })
    // The story is taller than the other parts, so it starts at the top of the window.
    if (part === 'story' || stage.current.getBoundingClientRect().top < 0) stage.current.scrollIntoView()
    flyFrom([...stage.current.querySelectorAll('[data-fly]')], places)
  }, [part])

  return (
    <div className={styles.journey} ref={stage}>
      <nav className={styles.parts} aria-label="Parts of the story">
        <button type="button" aria-current={part === 'background' ? 'step' : undefined} onClick={() => go('background')}>
          1. Real cases
        </button>
        <button type="button" aria-current={part === 'tool' || part === 'detail' ? 'step' : undefined} onClick={() => go('tool')}>
          2. The tool
        </button>
        <button type="button" aria-current={part === 'story' ? 'step' : undefined} onClick={() => go('story')}>
          3. The story
        </button>
      </nav>

      {part === 'background' && <Background onDone={() => go('tool')} onSkip={() => go('story')} />}
      {part === 'tool' && <Tool onBack={() => go('background')} onDone={() => go('detail')} />}
      {part === 'detail' && <ToolDetail onBack={() => go('tool')} onDone={() => go('story')} />}
      {part === 'story' && <Story contracts={contracts} plays={plays} />}
    </div>
  )
}
