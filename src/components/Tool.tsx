'use client'
// Introduces the tool between the real cases and the clients: what it does for each client, and how the team works with it.
import { Square } from './Square'
import styles from './Tool.module.css'

const SQUARES = Array.from({ length: 12 }, (_, order) => order)
const LOST = 4

const FOR_CLIENTS = [
  { title: 'A source publishes', text: 'A public list, an article or a post.', shape: 'fine' },
  { title: 'The guard compares', text: 'What was published, what PIOS saved, and what the client sees.', shape: 'missing' },
  { title: 'The client knows', text: 'The guard recovers what it can, and the screen says what is not certain.', shape: 'corrected' },
] as const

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
      <h1 tabIndex={-1} data-enter="1">
        Source guard checks the information before a client trusts it.
      </h1>
      <p className={styles.lead} data-enter="2">
        One guard would live inside each client&apos;s PIOS. It asks four questions about every source: is anything missing, does
        it match, has it changed, does it still exist?
      </p>

      <section className={styles.lane} aria-labelledby="for-clients" data-enter="3">
        <h2 id="for-clients">For each client, every time PIOS reads</h2>
        <ol>
          {FOR_CLIENTS.map(({ title, text, shape }) => (
            <li key={title}>
              <span className={styles.squares}>
                {SQUARES.map((order) => (
                  <Square key={order} flies order={order} shape={order >= SQUARES.length - LOST ? shape : 'fine'} />
                ))}
              </span>
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${styles.lane} ${styles.team}`} aria-labelledby="for-team" data-enter="4">
        <h2 id="for-team">For the team that builds it, every time a report arrives</h2>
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
