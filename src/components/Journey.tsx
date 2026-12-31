'use client'
// Joins the five parts of the page: what happened to others, the tool, the story of a client, a week at Codara and the engineering. It must not decide any result.
import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { Contract } from '../engine/types'
import type { readerLines } from '../app/realCode'
import type { ReadWeek } from '../app/week'
import { Background } from './Background'
import type { Drill } from './DrillLab'
import { Engineering } from './Engineering'
import { MeetClient } from './MeetClient'
import { changeSoftly, flyFrom, placesOf } from './fly'
import styles from './Journey.module.css'
import type { Plays } from './questions'
import { Story } from './Story'
import { Tool } from './Tool'
import { ToolDetail } from './ToolDetail'
import { Week } from './Week'

// The tool and the story have two pages each: first what or who it is, and then how it works or what happens.
type Part = 'background' | 'tool' | 'detail' | 'client' | 'story' | 'week' | 'engineering'
type Props = {
  contracts: Contract[]
  /** When the source wrote the list of contracts. */
  written: string
  plays: Plays
  savedWeek: ReadWeek
  code: ReturnType<typeof readerLines>
  drill: Drill
}

/** The whole story. The same squares travel from one part to the next. */
export function Journey({ contracts, written, plays, savedWeek, code, drill }: Props) {
  const [part, setPart] = useState<Part>('background')
  const stage = useRef<HTMLDivElement>(null)
  // Where the squares were before the part changed.
  const leaving = useRef<DOMRect[] | null>(null)

  function go(next: Part) {
    // The live gazette takes some seconds, so the server asks for it while the reader follows the story.
    if (next === 'client') void fetch('/api/week').catch(() => {})
    changeSoftly(() => {
      leaving.current = placesOf(stage.current!.querySelectorAll('[data-fly]'))
      // The browser takes the new picture right after this, so React must not wait.
      flushSync(() => setPart(next))
    })
  }

  useLayoutEffect(() => {
    if (!leaving.current || !stage.current) return
    const places = leaving.current
    leaving.current = null
    // The button that was pressed is gone, so the focus goes to the new headline.
    stage.current.querySelector('h1')?.focus({ preventScroll: true })
    // These parts are taller than the others, so they start at the top of the window. The soft change hides this jump.
    if (['story', 'week', 'engineering'].includes(part) || stage.current.getBoundingClientRect().top < 0) stage.current.scrollIntoView()
    flyFrom([...stage.current.querySelectorAll('[data-fly]')], places)
  }, [part])

  return (
    <div className={styles.journey} ref={stage}>
      <nav className={styles.parts} aria-label="Parts of the story">
        <button type="button" aria-current={part === 'background' ? 'step' : undefined} onClick={() => go('background')}>
          <span>1. </span>Real cases
        </button>
        <button type="button" aria-current={part === 'tool' || part === 'detail' ? 'step' : undefined} onClick={() => go('tool')}>
          <span>2. </span>The tool
        </button>
        <button type="button" aria-current={part === 'client' || part === 'story' ? 'step' : undefined} onClick={() => go('client')}>
          <span>3. </span>The story
        </button>
        <button type="button" aria-current={part === 'week' ? 'step' : undefined} onClick={() => go('week')}>
          <span>4. </span>One week<span> at Codara</span>
        </button>
        <button type="button" aria-current={part === 'engineering' ? 'step' : undefined} onClick={() => go('engineering')}>
          <span>5. </span>Engineering
        </button>
      </nav>

      {/* globals.css uses this name. In a CSS Module, the build would change it. */}
      <div style={{ viewTransitionName: 'part' }}>
        {part === 'background' && <Background onDone={() => go('tool')} onSkip={() => go('client')} />}
        {part === 'tool' && <Tool onBack={() => go('background')} onDone={() => go('detail')} />}
        {part === 'detail' && <ToolDetail onBack={() => go('tool')} onDone={() => go('client')} onWeek={() => go('week')} />}
        {part === 'client' && <MeetClient contracts={contracts} written={written} onBack={() => go('detail')} onDone={() => go('story')} />}
        {part === 'story' && <Story contracts={contracts} plays={plays} onBack={() => go('client')} onDone={() => go('week')} />}
        {part === 'week' && <Week saved={savedWeek} code={code} drill={drill} onBack={() => go('story')} onDone={() => go('engineering')} />}
        {part === 'engineering' && <Engineering onBack={() => go('week')} onRestart={() => go('background')} />}
      </div>
    </div>
  )
}
