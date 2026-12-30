// Lets the arrow keys walk through a group of squares, so that the Tab key stops only once. It must not choose any.
import type { KeyboardEvent } from 'react'

/** Moves the focus to the next or the previous button of the group. */
export function moveWithArrows(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
  const squares = [...event.currentTarget.querySelectorAll('button')]
  const position = squares.indexOf(event.target as HTMLButtonElement)
  if (!step || position === -1) return
  event.preventDefault()
  squares[position + step]?.focus()
}
