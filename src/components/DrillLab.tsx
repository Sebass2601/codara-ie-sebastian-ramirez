'use client'
// Runs the drill and shows how each rehearsal ended. It must not decide any result.
import { useState } from 'react'
import type { Check, DrillResult, Rehearsal } from '../engine/drill'
import styles from './DrillLab.module.css'
import { DrillCode, DrillSteps } from './DrillStack'
import { Packets } from './Packets'

type Run = { guardOn: boolean; results: DrillResult[] }

/** What the drill needs from the server. */
export type Drill = {
  rehearsals: Rehearsal[]
  /** Real tests of the drill, as text. */
  code: string
}

type Props = Drill & {
  /** The rehearsal that was born from the failure of this week. */
  thisWeek: Rehearsal['id']
}

// The copies travel through the four steps before each result appears.
const STEP_MS = 600
const LEGS = [['copy', 'break'], ['break', 'guard'], ['guard', 'compare']]
const delayOf = (index: number) => `${LEGS.length * STEP_MS + index * 110}ms`

/** The list of rehearsals, and the buttons that run them with and without the guard. */
export function DrillLab({ rehearsals, code, thisWeek }: Props) {
  const [last, setLast] = useState<Run | null>(null)
  const [running, setRunning] = useState(false)
  const [failed, setFailed] = useState(false)

  async function runDrill(guardOn: boolean) {
    if (running) return
    setRunning(true)
    setFailed(false)
    setLast(null)
    try {
      const response = await fetch('/api/drill', { method: 'POST', body: JSON.stringify({ guardOn }) })
      if (!response.ok) throw new Error('The drill did not run')
      setLast({ guardOn, ...(await response.json()) })
    } catch {
      setFailed(true)
    }
    setRunning(false)
  }

  return (
    <div>
      <DrillSteps>
        {last && <Packets trips={LEGS.map(([from, to], turn) => ({ from, to, squares: rehearsals.length, turn }))} turnMs={STEP_MS} />}
      </DrillSteps>
      <div className={styles.buttons}>
        <button
          type="button"
          className={styles.main}
          aria-disabled={running}
          data-calls={!last && !running ? true : undefined}
          onClick={() => runDrill(true)}
        >
          Run the drill
        </button>
        <button type="button" aria-disabled={running} onClick={() => runDrill(false)}>
          Run it without the guard
        </button>
      </div>

      <p className={styles.summary} role="status">
        {failed ? (
          'The drill could not run. Check your connection and press the button again.'
        ) : last ? (
          <span className={styles.result} style={{ animationDelay: delayOf(0) }}>
            {summaryOf(last)}
          </span>
        ) : (
          `${rehearsals.length} ways to test the guard`
        )}
      </p>

      <ol className={styles.list}>
        {rehearsals.map(({ id, breaks, mustDo }, index) => {
          const result = last?.results.find((one) => one.id === id)
          return (
            <li key={id} data-rehearsal={id} data-this-week={id === thisWeek || undefined}>
              <div>
                <b>{breaks}</b>
                {id === thisWeek && <em>The failure of this week</em>}
                <span>The guard must: {lowerFirst(mustDo)}.</span>
              </div>
              {result ? (
                <div className={styles.result} data-passed={result.passed} style={{ animationDelay: delayOf(index) }}>
                  <b>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="11" />
                      <path d={result.passed ? 'M7 12.4l3.4 3.4L17 9' : 'M8 8l8 8M16 8l-8 8'} />
                    </svg>
                    {result.passed ? 'Passed' : 'Failed'}
                  </b>
                  <span>{result.said}</span>
                </div>
              ) : (
                <div className={styles.waiting}>Not run yet</div>
              )}
              {result && <Checks checks={result.checks} open={id === thisWeek} delay={delayOf(index)} />}
            </li>
          )
        })}
      </ol>
      <DrillCode code={code} />
    </div>
  )
}

// Every comparison that the drill made, as it made it. The list of this week is open, to show that there is one.
function Checks({ checks, open, delay }: { checks: Check[]; open: boolean; delay: string }) {
  const passed = checks.filter((check) => check.passed).length
  return (
    <details className={`${styles.checks} ${styles.result}`} style={{ animationDelay: delay }} open={open}>
      <summary>
        {passed} of {checks.length} checks passed
      </summary>
      <table>
        <thead>
          <tr>
            <th>What the drill checked</th>
            <th>Expected</th>
            <th>Found</th>
          </tr>
        </thead>
        <tbody>
          {checks.map(({ what, expected, got, passed }) => (
            <tr key={what} data-passed={passed}>
              <td>{what}</td>
              <td>{expected}</td>
              <td>
                {got} <span>{passed ? '✓' : '✕'}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

function summaryOf({ guardOn, results }: Run) {
  const passed = results.filter((result) => result.passed).length
  const count = `${passed} of ${results.length} passed.`
  if (!guardOn) return `${count} Without the guard, nobody notices the other ${results.length - passed}.`
  return passed === results.length ? `${count} The guard still notices.` : `${count} The guard needs a repair.`
}

const lowerFirst = (text: string) => text[0].toLowerCase() + text.slice(1)
