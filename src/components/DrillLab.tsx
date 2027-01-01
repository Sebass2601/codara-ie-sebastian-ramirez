'use client'
// The drill of the week: it tests the reader before its correction goes to any client. It must not decide any result.
import type { DrillResult, Rehearsal } from '../engine/drill'
import styles from './DrillLab.module.css'
import { countPassed, DrillResults, useDrill } from './DrillResults'
import { DrillCode, DrillSteps } from './DrillStack'
import { Packets } from './Packets'

type Props = {
  rehearsals: Rehearsal[]
  /** Real tests of the drill, as text. */
  code: string
  /** The rehearsals that come from the failure of this week. */
  thisWeek: Rehearsal['id'][]
}

// The files travel through the four steps before each result appears.
const STEP_MS = 600
const LEGS = [['copy', 'read'], ['read', 'compare'], ['compare', 'decide']]

/** The rehearsals of the reader, and the buttons that run them with each correction. */
export function DrillLab({ rehearsals, code, thisWeek }: Props) {
  const drill = useDrill('reader')
  const { run, running, start } = drill

  return (
    <div>
      <DrillSteps>
        {run && <Packets trips={LEGS.map(([from, to], turn) => ({ from, to, squares: rehearsals.length, turn }))} turnMs={STEP_MS} />}
      </DrillSteps>
      <div className={styles.buttons}>
        <button
          type="button"
          className={styles.main}
          aria-disabled={running}
          data-calls={!run && !running ? true : undefined}
          onClick={() => start({ reader: 'corrected', guardOn: true })}
        >
          Run the drill
        </button>
        <button type="button" aria-disabled={running} onClick={() => start({ reader: 'once-corrected', guardOn: true })}>
          Run it with the first correction
        </button>
      </div>
      <DrillResults
        drill={drill}
        rehearsals={rehearsals}
        say={({ results }) => sayReader(results)}
        waiting={`${rehearsals.length} ways to test the reader`}
        thisWeek={thisWeek}
        startMs={LEGS.length * STEP_MS}
      />
      <DrillCode code={code} />
    </div>
  )
}

/** What the results of the reader mean. */
export function sayReader(results: DrillResult[]) {
  const { others, words } = countPassed(results)
  return others === 0 ? `${words} Every notice arrives.` : `${words} This version is not ready, and it must not go out.`
}
