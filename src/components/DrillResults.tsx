'use client'
// Runs one group of the drill and shows how each rehearsal ended. The two drills share it. It must not decide any result.
import { useState, type CSSProperties } from 'react'
import type { Check, DrillResult, ReaderVersion, Rehearsal } from '../engine/drill'
import styles from './DrillLab.module.css'

type Input = { reader: ReaderVersion; guardOn: boolean }
type Run = { input: Input; results: DrillResult[] }
type DrillRun = { run: Run | null; running: boolean; failed: boolean; start: (input: Input) => Promise<void> }

/** Runs the drill on the server, and keeps the results of one group. */
export function useDrill(group: Rehearsal['tests']): DrillRun {
  const [run, setRun] = useState<Run | null>(null)
  const [running, setRunning] = useState(false)
  const [failed, setFailed] = useState(false)

  async function start(input: Input) {
    if (running) return
    setRunning(true)
    setFailed(false)
    setRun(null)
    try {
      const response = await fetch('/api/drill', { method: 'POST', body: JSON.stringify(input) })
      if (!response.ok) throw new Error('The drill did not run')
      const answer: Record<Rehearsal['tests'], DrillResult[]> = await response.json()
      setRun({ input, results: answer[group] })
    } catch {
      setFailed(true)
    }
    setRunning(false)
  }

  return { run, running, failed, start }
}

type Props = {
  drill: DrillRun
  rehearsals: Rehearsal[]
  /** What the results mean, in one sentence. */
  say: (run: Run) => string
  /** What the page says before somebody runs the drill. */
  waiting: string
  /** The rehearsals that come from the failure of this week. */
  thisWeek?: Rehearsal['id'][]
  /** When the first result appears. */
  startMs?: number
}

/** The result in one sentence, and below it every rehearsal with its checks. */
export function DrillResults({ drill: { run, failed }, rehearsals, say, waiting, thisWeek = [], startMs = 0 }: Props) {
  const delayOf = (index: number) => ({ animationDelay: `${startMs + index * 110}ms` })
  return (
    <>
      <p className={styles.summary} role="status">
        {failed ? (
          'The drill could not run. Check your connection and press the button again.'
        ) : run ? (
          <span className={styles.result} style={delayOf(0)}>
            {say(run)}
          </span>
        ) : (
          waiting
        )}
      </p>
      <ol className={styles.list}>
        {rehearsals.map(({ id, tests, name, mustDo }, index) => {
          const result = run?.results.find((one) => one.id === id)
          const ofThisWeek = thisWeek.includes(id)
          return (
            <li key={id} data-rehearsal={id} data-this-week={ofThisWeek || undefined}>
              <div>
                <b>{name}</b>
                {ofThisWeek && <em>The failure of this week</em>}
                <span>
                  The {tests} must: {lowerFirst(mustDo)}.
                </span>
              </div>
              {result ? (
                <div className={styles.result} data-passed={result.passed} style={delayOf(index)}>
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
              {result && <Checks checks={result.checks} open={ofThisWeek} delay={delayOf(index)} />}
            </li>
          )
        })}
      </ol>
    </>
  )
}

// Every comparison that the drill made, as it made it. The ones of this week are open, to show that there is a list.
function Checks({ checks, open, delay }: { checks: Check[]; open: boolean; delay: CSSProperties }) {
  const passed = checks.filter((check) => check.passed).length
  return (
    <details className={`${styles.checks} ${styles.result}`} style={delay} open={open}>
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

/** How many rehearsals passed, in words and in numbers. */
export function countPassed(results: DrillResult[]) {
  const others = results.filter(({ passed }) => !passed).length
  return { others, words: `${results.length - others} of ${results.length} passed.` }
}

const lowerFirst = (text: string) => text[0].toLowerCase() + text.slice(1)
