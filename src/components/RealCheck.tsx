'use client'
// Lets a person check one real day of the official gazette. It must not decide any result.
import { useEffect, useState } from 'react'
import type { GazetteAnswer } from '../app/api/check/route'
import { GazetteResult, headlineOf } from './GazetteResult'
import styles from './RealCheck.module.css'

/** The day, the button and the result of the real check. */
export function RealCheck() {
  const [date, setDate] = useState('')
  const [today, setToday] = useState('')
  const [reading, setReading] = useState(false)
  const [answer, setAnswer] = useState<GazetteAnswer | null>(null)

  // The page is built once, so only the browser knows which day it is.
  useEffect(() => {
    const now = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' })
    setToday(now)
    setDate(now)
  }, [])

  async function check() {
    if (reading) return
    setReading(true)
    setAnswer(null)
    try {
      const response = await fetch('/api/check', { method: 'POST', body: JSON.stringify({ date }) })
      if (!response.ok) throw new Error('The check did not run')
      setAnswer(await response.json())
    } catch {
      setAnswer({ kind: 'no answer', date })
    }
    setReading(false)
  }

  return (
    <section className={styles.real} aria-labelledby="real">
      <div className={styles.top}>
        <div>
          <h2 id="real">Check a real source now</h2>
          <p>
            Choose a day. The app reads that day&apos;s official gazette of Spain (BOE), live, and the guard looks for
            notices that a simple reader would lose.
          </p>
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault()
              check()
            }}
          >
            <label>
              Day
              <input type="date" required value={date} max={today} onChange={(event) => setDate(event.target.value)} />
            </label>
            <button type="submit" aria-disabled={reading}>
              {reading ? 'Reading the gazette…' : 'Check this day'}
            </button>
          </form>
        </div>
        <aside>
          <h3>How it works</h3>
          <p>
            The gazette sends several notices as a list, but one notice alone. We wrote this simple reader for the demo:
            it expects lists, so it skips the ones that arrive alone, without an error. We do not know if PIOS has this problem.
          </p>
        </aside>
      </div>

      <p className={styles.announced} role="status">
        {reading ? 'Reading the gazette' : answer && headlineOf(answer)}
      </p>
      {answer && <GazetteResult answer={answer} />}
    </section>
  )
}
