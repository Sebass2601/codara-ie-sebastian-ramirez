'use client'
// Joins the four parts of the page: what happened to others, the tool, the choice of a client, and its story. It must not decide any result.
import { useLayoutEffect, useRef, useState } from 'react'
import type { ClientId, Contract } from '../engine/types'
import { Background } from './Background'
import { ClientChoice } from './ClientChoice'
import { CLIENT } from './clients'
import { flyFrom, placesOf } from './fly'
import styles from './Journey.module.css'
import type { Plays } from './questions'
import { Story } from './Story'
import { Tool } from './Tool'
import { ToolDetail } from './ToolDetail'

// The tool has two pages: what it is, and how the program works.
type Part = 'background' | 'tool' | 'detail' | 'choice' | 'story'
type Props = { contracts: Record<ClientId, Contract[]>; plays: Record<ClientId, Plays> }

/** The whole story. The same squares travel from one part to the next. */
export function Journey({ contracts, plays }: Props) {
  const [part, setPart] = useState<Part>('background')
  const [client, setClient] = useState<ClientId | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  // Where the squares were before the part changed.
  const leaving = useRef<DOMRect[] | null>(null)

  function go(next: Part, from: Element = stage.current!) {
    leaving.current = placesOf(from.querySelectorAll('[data-fly]'))
    setPart(next)
  }

  const other: ClientId = client === 'construction' ? 'software' : 'construction'
  function changeClient() {
    setClient(other)
    go('story')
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
  }, [part, client])

  return (
    <div className={styles.journey} ref={stage}>
      <nav className={styles.parts} aria-label="Parts of the story">
        <button type="button" aria-current={part === 'background' ? 'step' : undefined} onClick={() => go('background')}>
          1. Real cases
        </button>
        <button type="button" aria-current={part === 'tool' || part === 'detail' ? 'step' : undefined} onClick={() => go('tool')}>
          2. The tool
        </button>
        <button type="button" aria-current={part === 'choice' ? 'step' : undefined} onClick={() => go('choice')}>
          3. The client
        </button>
        <button
          type="button"
          aria-current={part === 'story' ? 'step' : undefined}
          disabled={client === null}
          onClick={() => go('story')}
        >
          4. The story
        </button>
        {part === 'story' && (
          <button type="button" className={styles.other} onClick={changeClient}>
            Change to {CLIENT[other].name}
          </button>
        )}
      </nav>

      {part === 'background' && <Background onDone={() => go('tool')} onSkip={() => go('choice')} />}
      {part === 'tool' && <Tool onBack={() => go('background')} onDone={() => go('detail')} />}
      {part === 'detail' && <ToolDetail onBack={() => go('tool')} onDone={() => go('choice')} />}
      {part === 'choice' && (
        <ClientChoice
          contracts={contracts}
          plays={plays}
          onChoose={(chosen, card) => {
            setClient(chosen)
            go('story', card)
          }}
        />
      )}
      {part === 'story' && client && (
        <Story
          key={client}
          client={client}
          contracts={contracts[client]}
          plays={plays[client]}
          onOtherClient={changeClient}
        />
      )}
    </div>
  )
}
