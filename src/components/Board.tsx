'use client'
// Draws the path of the contracts: public list, reader, guard and PIOS. It must only show what the scene says.
import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { Scene } from '../engine/story'
import type { ClientId, Contract } from '../engine/types'
import { CLIENT } from './clients'
import styles from './Board.module.css'

const TRAVEL_MS = 1500
const DELAY_MS = 18
// Squares travel in a few rows, so that they look like a stream and not like one line.
const LANES = 7

type Props = {
  client: ClientId
  contracts: Contract[]
  scene: Scene
  picked: Contract | null
  onPick: (contract: Contract) => void
}

/** The panel where every contract is one square. */
export function Board({ client, contracts, scene, picked, onPick }: Props) {
  const board = useRef<HTMLDivElement>(null)
  const count = useTravel(board, scene)
  const pages = Array.from({ length: Math.max(...contracts.map(({ page }) => page)) }, (_, index) => index + 1)
  const missing = new Set(scene.missing)
  const saved = new Set(scene.saved)
  const late = new Set(scene.late)

  return (
    <div className={styles.board} ref={board}>
      <section className={styles.list} aria-label="Public list" onKeyDown={moveWithArrows}>
        <h2>Public contracts, Spain</h2>
        <p>Open to offers, newest first</p>
        {pages.map((page) => {
          const inPage = contracts.filter((contract) => contract.page === page)
          return (
            <div className={styles.page} key={page}>
              <div className={styles.pageName}>
                <b>Page {page}</b>
                <span>{inPage.length} contracts</span>
              </div>
              <div className={styles.squares}>
                {inPage.map((contract, order) => (
                  <button
                    type="button"
                    key={contract.id}
                    className={styles.square}
                    data-published={contract.id}
                    data-fly
                    style={{ '--order': order } as CSSProperties}
                    data-state={missing.has(contract.id) ? 'missing' : 'arrived'}
                    aria-label={contract.title}
                    aria-pressed={picked?.id === contract.id}
                    // One stop for the Tab key. The arrow keys move between squares.
                    tabIndex={contract.id === (picked?.id ?? contracts[0].id) ? 0 : -1}
                    onClick={() => onPick(contract)}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </section>

      <div className={styles.station} data-stop="reader">
        <b>Reader</b>
        <span data-enter="1" key={scene.reader}>
          {scene.reader}
        </span>
      </div>
      <div className={styles.station} data-stop="guard" data-guard={scene.guardState}>
        <b>Guard</b>
        <span data-enter="1" key={scene.guard}>
          {scene.guard}
        </span>
      </div>

      <section className={styles.pios} aria-label={CLIENT[client].pios}>
        <h2>{CLIENT[client].pios}</h2>
        <p>{CLIENT[client].who} (invented example)</p>
        <p className={styles.count}>
          <b>{count}</b> {scene.total === null ? 'contracts' : `of ${scene.total}`}
        </p>
        <div className={styles.squares} aria-hidden="true">
          {contracts.map(({ id }) => (
            <i
              key={id}
              className={styles.square}
              data-saved={id}
              data-state={late.has(id) ? 'late' : saved.has(id) ? 'arrived' : missing.has(id) ? 'missing' : 'empty'}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

/** Moves the squares that have just arrived, and returns how many have landed. */
function useTravel(board: React.RefObject<HTMLDivElement | null>, scene: Scene) {
  const [count, setCount] = useState(scene.saved.length)
  const before = useRef(scene.saved)

  useLayoutEffect(() => {
    const arriving = scene.saved.filter((id) => !before.current.includes(id))
    before.current = scene.saved
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!board.current || arriving.length === 0 || calm) {
      setCount(scene.saved.length)
      return
    }

    setCount(scene.saved.length - arriving.length)
    const find = (selector: string) => middleOf(board.current!.querySelector(selector)!)
    const reader = find('[data-stop=reader]')
    const guard = find('[data-stop=guard]')

    // Measure everything first. Moving while measuring would be slow.
    const trips = arriving.map((id) => {
      const square = board.current!.querySelector(`[data-saved="${id}"]`)!
      return { square, from: find(`[data-published="${id}"]`), to: middleOf(square) }
    })

    const animations = trips.map(({ square, from, to }, index) => {
      const lane = ((index % LANES) - (LANES - 1) / 2) * 9
      const at = (x: number, y: number) => `translate(${x - to.x}px, ${y - to.y}px)`
      const animation = square.animate(
        [
          { transform: at(from.x, from.y) },
          { transform: at(reader.x, reader.y + lane), offset: 0.38 },
          { transform: at(guard.x, guard.y + lane), offset: 0.62 },
          { transform: 'none' },
        ],
        { duration: TRAVEL_MS, delay: index * DELAY_MS, easing: 'cubic-bezier(.45, .05, .3, 1)', fill: 'backwards' },
      )
      // The count follows the squares, and never goes ahead of them.
      animation.onfinish = () => setCount((landed) => landed + 1)
      return animation
    })

    return () => animations.forEach((animation) => animation.cancel())
  }, [board, scene])

  return count
}

function middleOf(element: Element) {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { x: left + width / 2, y: top + height / 2 }
}

function moveWithArrows(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
  const squares = [...event.currentTarget.querySelectorAll('button')]
  const position = squares.indexOf(event.target as HTMLButtonElement)
  if (!step || position === -1) return
  event.preventDefault()
  squares[position + step]?.focus()
}
