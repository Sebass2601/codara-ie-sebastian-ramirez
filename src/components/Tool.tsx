'use client'
// Introduces the tool between the real cases and the clients: what it does for each client, and how the team works with it.
import { CONCEPTS } from '../engine/concepts'
import { ConceptLink } from './ConceptLink'
import { Pipeline } from './Pipeline'
import styles from './Tool.module.css'

const FOR_THE_TEAM = [
  { title: 'Read the report', text: 'It says what failed, and if the same mistake repeats.' },
  { title: 'Solve it and prove it', text: 'The team corrects the problem. A drill repeats the same failure on a saved copy, to prove that it is solved.' },
  { title: 'Improve PIOS', text: 'Its reader does not make the same mistake again. The change is ready only when every drill passes.' },
  { title: 'Protect everyone', text: 'The better PIOS goes to every client.' },
]

type Props = { onBack: () => void; onDone: () => void }

/** One screen with the two ways of using the tool. */
export function Tool({ onBack, onDone }: Props) {
  return (
    <div className={styles.tool}>
      <h1 className={styles.wide} tabIndex={-1} data-enter="1">
        Source guard checks the information before a client trusts it.
      </h1>
      <p className={`${styles.lead} ${styles.wide}`} data-enter="2">
        It asks four questions about every source: is anything missing, does it match, has it changed, does it still exist? Engineers
        call this pattern <ConceptLink concept={CONCEPTS.gate} />: new information waits until it passes the check.
      </p>

      <section className={styles.lane} aria-labelledby="for-clients" data-enter="3">
        <h2 id="for-clients">Where it would sit in the PIOS of each client</h2>
        <Pipeline />
      </section>

      <section className={`${styles.lane} ${styles.team}`} aria-labelledby="for-team" data-enter="4">
        <h2 id="for-team">For the team that builds it</h2>
        <p className={styles.why}>
          Every time the guard finds a problem in the data, it sends a report to the Codara team. If PIOS made the mistake, the team corrects it. If the source changed, the client is warned and the team keeps a note.
        </p>
        <ol>
          {FOR_THE_TEAM.map(({ title, text }) => (
            <li key={title}>
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </section>

      <div className={styles.controls}>
        <button type="button" onClick={onBack}>
          Back
        </button>
        <button type="button" className={styles.main} onClick={onDone}>
          Next
        </button>
        <p>This is a proposal. The demo shows it on a small imitation of PIOS.</p>
      </div>
    </div>
  )
}
