// Shows what one real check found. It must take every number from the answer, and never sound calm without proof.
import type { GazetteAnswer } from '../app/api/check/route'
import { day } from '../engine/format'
import type { Notice } from '../engine/gazetteGuard'
import styles from './GazetteResult.module.css'
import { ReportFacts } from './ReportFacts'

// Enough to see what was lost. The rest opens when a person asks for it.
const FIRST = 4

// The gazette names its sections in Spanish. A new section keeps its own name.
const SECTION: Record<string, string> = {
  '1': 'Laws and general rules',
  '2A': 'Appointments',
  '2B': 'Public job openings',
  '3': 'Other rules',
  '4': 'Courts',
  '5A': 'Public contracts',
  '5B': 'Other official notices',
  '5C': 'Private notices',
}

/** The result in one sentence. */
export function headlineOf(answer: GazetteAnswer) {
  if (answer.kind === 'no issue') return `There is no gazette for ${day(answer.date)}.`
  if (answer.kind === 'no answer') return 'We could not read the gazette.'
  const { published, saved, state } = answer.check
  if (saved < published) return `A simple reader misses ${published - saved} of ${published} notices.`
  return state === 'complete' ? 'Nothing is missing.' : 'We cannot be sure that everything arrived.'
}

/** The whole result: the sentence, one square for each notice, the report and the lost notices. */
export function GazetteResult({ answer }: { answer: GazetteAnswer }) {
  if (answer.kind !== 'checked') {
    return (
      <div className={styles.result}>
        <h3>{headlineOf(answer)}</h3>
        <p>
          {answer.kind === 'no issue'
            ? 'The gazette says that this day has no issue. It is not usually published on Sundays, and today may not be out yet. Choose another day.'
            : 'It did not answer as expected. This does not mean that nothing is missing. Try again in a moment.'}
        </p>
      </div>
    )
  }

  const { date, readAt, check } = answer
  const lost = check.sections.flatMap(({ code, name, missing }) =>
    missing.map((notice) => ({ ...notice, section: SECTION[code] ?? name })),
  )
  const hour = new Date(readAt).toLocaleTimeString('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' })

  return (
    <div className={styles.result}>
      <h3>{headlineOf(answer)}</h3>
      <p>
        {check.recovered > 0 && `The guard found ${check.recovered} more in the same file, and recovered them. `}
        This is the real gazette of {day(date)}, read at {hour}, Madrid time.
      </p>

      <div className={styles.panels}>
        <div className={styles.sections}>
          <p className={styles.legend}>
            <span>
              <i data-found="legend-reader" /> Found by the simple reader
            </span>
            <span>
              <i data-found="legend-guard" /> Found only by the guard
            </span>
          </p>
          <ul>
            {check.sections.map(({ code, name, published, missing }) => (
              <li key={code}>
                <span>{SECTION[code] ?? name}</span>
                <span className={styles.squares} aria-hidden="true">
                  {Array.from({ length: published }, (_, index) => (
                    <i key={index} data-found={index < published - missing.length ? 'reader' : 'guard'} />
                  ))}
                </span>
                <b>
                  {published - missing.length} of {published}
                </b>
              </li>
            ))}
          </ul>
        </div>

        <section className={styles.team}>
          <h4>What the Codara team would receive</h4>
          {check.report ? <ReportFacts report={check.report} /> : <p>Nothing. There is no failure to report.</p>}
        </section>
      </div>

      {lost.length > 0 && (
        <div className={styles.lost}>
          <h4>The notices that the simple reader misses</h4>
          <Notices notices={lost.slice(0, FIRST)} />
          {lost.length > FIRST && (
            <details>
              <summary>Show the other {lost.length - FIRST}</summary>
              <Notices notices={lost.slice(FIRST)} />
            </details>
          )}
        </div>
      )}
    </div>
  )
}

function Notices({ notices }: { notices: (Notice & { section: string })[] }) {
  return (
    <ul>
      {notices.map(({ id, title, url, section }) => (
        <li key={id}>
          <span>{section}</span>
          <a href={url} target="_blank" rel="noreferrer" lang="es">
            {title}
          </a>
        </li>
      ))}
    </ul>
  )
}
