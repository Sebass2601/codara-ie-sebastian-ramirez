// Shows one report for the Codara team. It must only show what the engine wrote.
import { percent } from '../engine/format'
import type { Audit, TeamReport } from '../engine/types'
import styles from './ReportFacts.module.css'

/** The facts of a report, one per line. */
export function ReportFacts({ report }: { report: TeamReport }) {
  return (
    <dl className={styles.facts}>
      {report.note && (
        <>
          <dt>Kind</dt>
          <dd>A note, not a repair</dd>
        </>
      )}
      <dt>Problem</dt>
      <dd>{report.problem}</dd>
      <dt>Certainty</dt>
      <dd>{report.certainty === 'confirmed' ? 'Confirmed' : 'Suspected'}</dd>
      {report.missing !== undefined && (
        <>
          <dt>Recovered</dt>
          <dd>
            {report.recovered} of {report.missing}
          </dd>
        </>
      )}
      {report.pattern && (
        <>
          <dt>Pattern</dt>
          <dd>{report.pattern}</dd>
        </>
      )}
      {report.audit && (
        <>
          <dt>Completeness</dt>
          <dd>{completenessOf(report.audit)}</dd>
          <dt>Gate</dt>
          <dd>{report.audit.gate === 'open' ? 'Open: the alerts can use this reading' : 'Closed: the alerts that count must wait'}</dd>
        </>
      )}
      <dt>Suggestion</dt>
      <dd>{report.suggestion}</dd>
    </dl>
  )
}

function completenessOf({ completeness }: Audit) {
  if (!completeness) return 'Unknown. The list could not be read to the end'
  const { before, after } = completeness
  return after > before ? `${percent(before)}, and ${percent(after)} after the recovery` : percent(after)
}
