'use client'
// Runs the drill and shows how each rehearsal ended. It must not decide any result.
import { useState } from 'react'
import type { DrillResult, Rehearsal } from '../engine/drill'
import styles from './DrillLab.module.css'

type Run = { guardOn: boolean; results: DrillResult[] }

/** The list of rehearsals, and the buttons that run them with and without the guard. */
export function DrillLab({ rehearsals }: { rehearsals: Rehearsal[] }) {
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
      setLast({ guardOn, results: await response.json() })
    } catch {
      setFailed(true)
    }
    setRunning(false)
  }

  return (
    <section className={styles.drill} aria-labelledby="drill">
      <div className={styles.top}>
        <div>
          <h2 id="drill">Who checks the guard?</h2>
          <p>
            The drill does. It breaks saved copies on purpose, and proves that the guard still notices. It would run only
            inside Codara, and never on a client&apos;s system.
          </p>
          <div className={styles.buttons}>
            <button type="button" className={styles.main} aria-disabled={running} onClick={() => runDrill(true)}>
              Run the drill
            </button>
            <button type="button" aria-disabled={running} onClick={() => runDrill(false)}>
              Run it without the guard
            </button>
          </div>
        </div>
        <aside>
          <h3>How it works</h3>
          <p>
            Nobody tells the guard what was broken. Its answer is compared with the original. In a real PIOS, Codara could
            run it each time the code changes, and a failure would stop the change.
          </p>
        </aside>
      </div>

      <p className={styles.summary} role="status">
        {failed
          ? 'The drill could not run. Check your connection and press the button again.'
          : last
            ? summaryOf(last)
            : `${rehearsals.length} ways to test the guard`}
      </p>

      <ol className={styles.list}>
        {rehearsals.map(({ id, breaks, mustDo }, index) => {
          const result = last?.results.find((one) => one.id === id)
          return (
            <li key={id} data-rehearsal={id}>
              <div>
                <b>{breaks}</b>
                <span>The guard must: {lowerFirst(mustDo)}.</span>
              </div>
              {result ? (
                <div className={styles.result} data-passed={result.passed} style={{ animationDelay: `${index * 110}ms` }}>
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
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function summaryOf({ guardOn, results }: Run) {
  const passed = results.filter((result) => result.passed).length
  const count = `${passed} of ${results.length} passed.`
  if (!guardOn) return `${count} Without the guard, nobody notices the other ${results.length - passed}.`
  return passed === results.length ? `${count} The guard still notices.` : `${count} The guard needs a repair.`
}

const lowerFirst = (text: string) => text[0].toLowerCase() + text.slice(1)
