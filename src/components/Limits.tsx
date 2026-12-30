// Says what the guard cannot catch, so that nobody trusts it too much.
import styles from './Limits.module.css'

const LIMITS = [
  ['A source that nobody connected.', 'The guard cannot miss what it does not know about.'],
  ['Information that is complete but false.', 'It checks that PIOS says what the source says, not that the source is right.'],
  ['A gap in a source without a list.', 'With nothing to compare, it can only suspect.'],
  ['A change that appears and disappears between two visits.', 'Nobody was looking at that moment.'],
]

/** The list of things that the guard cannot catch. */
export function Limits() {
  return (
    <ul className={styles.limits}>
      {LIMITS.map(([what, why]) => (
        <li key={what}>
          <b>{what}</b> {why}
        </li>
      ))}
    </ul>
  )
}
