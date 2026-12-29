// Shows where the data comes from and when it was copied. It must not contain any fixed name or date.
import { day, dayAndHour } from '../engine/format'
import styles from './SourceNote.module.css'

type Source = { name: string; listWrittenAt: string; copiedAt: string }

/** The source of the saved copy, with its two dates. */
export function SourceNote({ source }: { source: Source }) {
  return (
    <dl className={styles.facts}>
      <div>
        <dt>Public source</dt>
        <dd>{source.name}</dd>
      </div>
      <div>
        <dt>List written</dt>
        <dd>{`${dayAndHour(source.listWrittenAt)}, Madrid time`}</dd>
      </div>
      <div>
        <dt>Copied</dt>
        <dd>{day(source.copiedAt)}</dd>
      </div>
    </dl>
  )
}
