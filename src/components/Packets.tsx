'use client'
// Draws the squares that travel between the stops of a map. It must not say anything that the map does not say in words.
import { useLayoutEffect, useRef } from 'react'
import type { Trip } from '../engine/weekMap'
import { travel } from './fly'
import styles from './Packets.module.css'

type Props = { trips: Trip[]; turnMs?: number; repeat?: boolean }

/** The squares of some trips. They move once when they appear, so a new React key moves them again. */
export function Packets({ trips, turnMs, repeat }: Props) {
  const all = useRef<HTMLDivElement>(null)
  const squares = trips.flatMap(({ squares, ...trip }) => Array.from({ length: squares }, (_, place) => ({ ...trip, place })))

  useLayoutEffect(() => {
    const { children, parentElement } = all.current!
    return travel(parentElement!, squares.map((trip, index) => ({ ...trip, square: children[index] })), { turnMs, repeat })
    // Only when they appear. A new drawing of the same scene must not send them twice.
  }, [])

  return (
    <div ref={all} className={styles.packets} aria-hidden="true">
      {squares.map(({ from, to, place }) => (
        <i key={`${from} ${to} ${place}`} className={styles.packet} data-packet />
      ))}
    </div>
  )
}
