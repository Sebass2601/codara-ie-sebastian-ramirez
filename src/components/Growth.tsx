// Says how the project can grow. It must say that none of it is built, and link only to what exists today.
import { FileLink } from './FileLink'
import styles from './Limits.module.css'

const STEPS = [
  {
    what: 'More sources.',
    how: 'Each new source would need its own connection, and the guard would ask it the same four questions.',
    file: 'src/app/gazette.ts',
  },
  {
    what: 'A memory for each client.',
    how: 'Every audit and every bookmark would stay in the database of that client, so the guard continues where it stopped.',
    file: 'db/schema.sql',
  },
  {
    what: 'A rhythm for each source.',
    how: 'A source that changes often would get more visits, and a quiet one fewer, so that thousands do not overload the guard.',
    file: 'src/engine/schedule.ts',
  },
  {
    what: 'One inbox for all the PIOSs.',
    how: 'With a hundred clients, the team would read one failure that repeats, and not a hundred reports.',
    file: 'src/engine/week.ts',
  },
]

/** Four next steps, each one with the part of the project that it starts from. */
export function Growth() {
  return (
    <ul className={styles.limits}>
      {STEPS.map(({ what, how, file }) => (
        <li key={file}>
          <b>{what}</b> {how}
          <span className={styles.start}>
            It starts from <FileLink file={file} />
          </span>
        </li>
      ))}
    </ul>
  )
}
