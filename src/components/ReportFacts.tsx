// Shows one report for the Codara team. It must only show what the engine wrote.
import type { TeamReport } from '../engine/types'
import styles from './ReportFacts.module.css'

/** The facts of a report, one per line. */
export function ReportFacts({ report }: { report: TeamReport }) {
  return (
    <dl className={styles.facts}>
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
      <dt>Suggestion</dt>
      <dd>{report.suggestion}</dd>
    </dl>
  )
}
