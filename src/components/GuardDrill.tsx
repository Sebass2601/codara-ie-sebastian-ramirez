'use client'
// The step of the week that tests the guard: why it needs its own drill, and the drill itself. It must not decide any result.
import type { DrillResult, Rehearsal } from '../engine/drill'
import styles from './DrillLab.module.css'
import { countPassed, DrillResults, useDrill } from './DrillResults'
import { FileLink } from './FileLink'

const REASONS = [
  {
    reason: 'It judges the correction',
    text: 'It counts the real week, and says if the new reader lost a notice. A broken guard could say that nothing is missing.',
  },
  {
    reason: 'It fails in silence',
    text: 'A broken guard sends no reports. On a good day, it sends none either. From outside, they look the same.',
  },
  {
    reason: 'A wrong answer reaches every client',
    text: 'If we believe a broken guard, a bad reader goes to all of them. This check takes seconds.',
  },
  {
    reason: 'Its code can change too',
    text: 'To follow a new source, or to add a check. A change can break something that worked before.',
  },
]

/** The reasons, the rehearsals of the guard, and the buttons that run them with and without it. */
export function GuardDrill({ rehearsals }: { rehearsals: Rehearsal[] }) {
  const drill = useDrill('guard')
  const { run, running, start } = drill

  return (
    <div>
      <ul className={styles.reasons}>
        {REASONS.map(({ reason, text }) => (
          <li data-reason key={reason}>
            <b>{reason}</b>
            <span>{text}</span>
          </li>
        ))}
      </ul>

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
        <button type="button" aria-disabled={running} onClick={() => start({ reader: 'corrected', guardOn: false })}>
          Run it without the guard
        </button>
      </div>
      <DrillResults
        drill={drill}
        rehearsals={rehearsals}
        say={({ results, input }) => sayGuard(results, input.guardOn)}
        waiting={`${rehearsals.length} ways to test the guard`}
      />
      <p className={styles.when}>
        Run both drills after each change of the reader or of the guard. One command does it, <code>npm run drill</code>, and it ends
        with an error if one test fails: <FileLink file="scripts/drill.mjs" />. The code of the guard is in{' '}
        <FileLink file="src/engine/guard.ts" /> and <FileLink file="src/engine/gazetteGuard.ts" />.
      </p>
    </div>
  )
}

/** What the results of the guard mean. */
export function sayGuard(results: DrillResult[], guardOn: boolean) {
  const { others, words } = countPassed(results)
  if (!guardOn) return `${words} Without the guard, nobody notices the other ${others}.`
  return others === 0 ? `${words} The guard still notices.` : `${words} The guard needs a repair.`
}
