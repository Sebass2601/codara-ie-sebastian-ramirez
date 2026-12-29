// Shows where the data comes from and when it was copied. It must not contain any fixed name or date.
import styles from './SourceNote.module.css'

type Source = { name: string; listWrittenAt: string; copiedAt: string }

// The file already holds Madrid time, so it is read and shown as UTC to keep the same hour.
const day = (date: string) =>
  new Date(date.slice(0, 10)).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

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
        <dd>{`${day(source.listWrittenAt)} at ${source.listWrittenAt.slice(11, 16)}, Madrid time`}</dd>
      </div>
      <div>
        <dt>Copied</dt>
        <dd>{day(source.copiedAt)}</dd>
      </div>
    </dl>
  )
}
