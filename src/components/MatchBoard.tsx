'use client'
// Draws one date in the source and on the client's screen, and every contract below. It must only show what the scene says.
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { day } from '../engine/format'
import type { MatchScene } from '../engine/matchStory'
import type { ClientId } from '../engine/types'
import { CLIENT } from './clients'
import { flyFrom, prefersCalm } from './fly'
import styles from './MatchBoard.module.css'
import { Square } from './Square'

const PARTS = ['day', 'month', 'year'] as const

type Props = { client: ClientId; scene: MatchScene }

/** The panel where a date can change on its way to the client. */
export function MatchBoard({ client, scene }: Props) {
  const { example, ids, wrong, corrected, pattern, guard, guardState } = scene
  const board = useRef<HTMLDivElement>(null)
  useDateTravel(board, example.source, example.shown)
  useRegroup(board, scene)

  const isWrong = wrong.includes(example.id)
  // The person who watches can see the mistake before the guard finds it. The client cannot.
  const unnoticed = example.shown !== null && example.shown !== example.source && !isWrong
  const status = isWrong
    ? 'Does not match the source'
    : unnoticed
      ? 'The client gets no warning.'
      : corrected.includes(example.id)
        ? 'Corrected from the source'
        : ''
  const fine = ids.filter((id) => !wrong.includes(id))
  const compared = wrong.length + corrected.length > 0

  return (
    <div className={styles.board} ref={board}>
      <section className={styles.side} data-side="source" aria-label="The official source">
        <h2>The official source</h2>
        <p lang="es">{example.title}</p>
        <DateParts date={example.source} />
        <a href={example.url} target="_blank" rel="noreferrer">
          Open the official page
        </a>
      </section>

      <div className={styles.guard} data-guard={guardState}>
        <b>Guard</b>
        <span data-enter="1" key={guard}>
          {guard}
        </span>
      </div>

      <section className={styles.side} data-side="screen" data-wrong={isWrong || undefined} aria-label={CLIENT[client].pios}>
        <h2>{CLIENT[client].pios}</h2>
        <p>{CLIENT[client].who} (invented example)</p>
        {example.shown ? <DateParts date={example.shown} source={example.source} /> : <div className={styles.empty}>Nothing on the screen yet.</div>}
        <p key={status} data-enter="2">
          {status}
        </p>
      </section>

      <div className={styles.groups}>
        <div className={styles.group}>
          <h3 key={`${compared} ${fine.length}`} data-enter="1">
            {compared
              ? `${fine.length} match the source${corrected.length > 0 ? `, ${corrected.length} of them corrected` : ''}`
              : `${ids.length} contracts on the screen of ${CLIENT[client].name}`}
          </h3>
          <div className={styles.squares}>
            {fine.map((id) => (
              <Square key={id} id={id} shape={corrected.includes(id) ? 'corrected' : 'fine'} />
            ))}
          </div>
        </div>
        {wrong.length > 0 && (
          <div className={styles.group} data-pattern={pattern ? true : undefined}>
            <h3 key={pattern?.how} data-enter="1">
              {pattern ? `${pattern.count} with the same mistake: ${pattern.how}` : `${wrong.length} do not match`}
            </h3>
            <div className={styles.squares}>
              {wrong.map((id, order) => (
                <Square key={id} id={id} shape="wrong" order={order} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const partsOf = (date: string) => ({ year: date.slice(0, 4), month: date.slice(5, 7), day: date.slice(8, 10) })

/** One date in three numbers. With a source, it marks the numbers that are not the same there. */
function DateParts({ date, source = date }: { date: string; source?: string }) {
  const parts = partsOf(date)
  const original = partsOf(source)
  return (
    <div className={styles.date}>
      <div className={styles.parts} aria-hidden="true">
        {PARTS.map((part) => (
          <span key={part}>
            <b data-part={part} data-moved={parts[part] !== original[part] || undefined}>
              {parts[part]}
            </b>
            <small>{part}</small>
          </span>
        ))}
      </div>
      <p>
        Send the offer by <b>{day(date)}</b>
      </p>
    </div>
  )
}

/** Moves each number of the date from the source to the screen. When two are swapped, their paths cross. */
function useDateTravel(board: RefObject<HTMLDivElement | null>, source: string, shown: string | null) {
  const before = useRef(shown)

  useLayoutEffect(() => {
    const changed = shown !== before.current
    before.current = shown
    if (!changed || !shown || !board.current) return
    const find = (side: string, part: string) => board.current!.querySelector(`[data-side=${side}] [data-part=${part}]`)!
    const from = partsOf(source)
    const to = partsOf(shown)
    for (const part of PARTS) {
      // The same number keeps its identity, even when it lands in another place.
      const origin = from[part] === to[part] ? part : (PARTS.find((other) => from[other] === to[part]) ?? part)
      flyFrom([find('screen', part)], [find('source', origin).getBoundingClientRect()], { duration: 1500 })
    }
  }, [board, source, shown])
}

/** Lets each square travel when it changes group. */
function useRegroup(board: RefObject<HTMLDivElement | null>, scene: MatchScene) {
  const before = useRef(new Map<string, { x: number; y: number }>())

  useLayoutEffect(() => {
    const panel = board.current!.getBoundingClientRect()
    const now = new Map<string, { x: number; y: number }>()
    const squares = board.current!.querySelectorAll<HTMLElement>('[data-id]')
    for (const square of squares) {
      // Measured from the panel, because the page may have moved in between.
      const { left, top } = square.getBoundingClientRect()
      now.set(square.dataset.id!, { x: left - panel.left, y: top - panel.top })
    }
    if (!prefersCalm()) {
      squares.forEach((square, index) => {
        const [from, to] = [before.current.get(square.dataset.id!), now.get(square.dataset.id!)!]
        if (!from || (from.x === to.x && from.y === to.y)) return
        square.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, { transform: 'none' }], {
          duration: 900,
          delay: index * 4,
          easing: 'cubic-bezier(.45, .05, .2, 1)',
          fill: 'backwards',
        })
      })
    }
    before.current = now
  }, [board, scene])
}
