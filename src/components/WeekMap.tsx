'use client'
// Draws the way of the week: the gazette, the reader, each PIOS and the team. It must take every state from the engine.
import type { ReactNode } from 'react'
import type { Week } from '../engine/week'
import { arrivesAt, mapOf } from '../engine/weekMap'
import type { Show } from '../engine/weekStory'
import { TURN_MS } from './fly'
import { Packets } from './Packets'
import styles from './WeekMap.module.css'

type Props = { show: Show; week: Week; asking: boolean; onAsk: () => void }

/** The map. In the first scene, the reader is a button that starts the week. */
export function WeekMap({ show, week, asking, onAsk }: Props) {
  const { gazette, reader, pios, team, trips, oneSquare, inTest } = mapOf(show, week)
  const ask = show === 'ask'
  // While the gazette has not answered, only the questions travel. Nothing has arrived yet.
  const moving = asking ? [{ from: 'reader', to: 'gazette', squares: week.days.length, turn: 0 }] : trips

  // A state appears when its squares have landed. The key starts it again in each scene.
  const state = (stop: string, words: string) => (
    <span key={show} className={styles.state} style={{ animationDelay: `${arrivesAt(stop, trips) * TURN_MS}ms` }}>
      {words}
    </span>
  )
  const readerInside: ReactNode = (
    <>
      <b>PIOS reader</b>
      {asking ? <span className={styles.state}>Asking the gazette</span> : state('reader', reader)}
    </>
  )

  return (
    <div className={styles.map} data-test={inTest || undefined}>
      {inTest && <p className={styles.where}>Inside Codara, with a copy of the week</p>}
      <Packets key={`${show} ${asking}`} trips={moving} repeat={asking} />
      <div className={styles.stop} data-stop="gazette">
        <b>{inTest ? 'Copy of the gazette' : 'Official gazette'}</b>
        {state('gazette', gazette)}
      </div>
      {ask ? (
        <button type="button" className={styles.reader} data-stop="reader" data-asking={asking || undefined} aria-disabled={asking} onClick={onAsk}>
          {readerInside}
        </button>
      ) : (
        <div className={styles.reader} data-stop="reader" data-bad={show === 'cause' || undefined}>
          {readerInside}
        </div>
      )}
      <div className={styles.pioses}>
        {/* A correction never starts in the PIOS of a client. */}
        {inTest ? (
          <div className={styles.stop} data-stop="test">
            <b>
              Test PIOS <small>(invented example)</small>
            </b>
            {state('test', pios)}
          </div>
        ) : (
          Array.from({ length: week.pioses }, (_, index) => (
            <div key={index} className={styles.pios} data-stop={`pios-${index + 1}`}>
              <b>
                PIOS {index + 1} <small>(invented example)</small>
              </b>
              {state(`pios-${index + 1}`, pios)}
            </div>
          ))
        )}
      </div>
      <div className={styles.stop} data-stop="team">
        <b>Codara team</b>
        {state('team', team)}
      </div>
      <p className={styles.caption} role="status">
        {asking ? 'Asking for the last seven days. The gazette can take some seconds to answer.' : oneSquare}
      </p>
    </div>
  )
}
