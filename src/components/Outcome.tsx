// Shows the two sides of the same moment: what the client sees, and what the Codara team receives.
import type { Moment } from '../engine/story'
import styles from './Outcome.module.css'

/** The client's message in a light panel, and the team's report in a dark one. */
export function Outcome({ scene }: { scene: Moment }) {
  const { client, clientState, report, teamNote } = scene
  const calm = clientState === null || clientState === 'complete'

  return (
    <section className={styles.outcome}>
      <h2>What each one would see in PIOS</h2>
      <div className={styles.sides}>
        <section className={styles.client}>
          <h3>What the client sees</h3>
          {client ? (
            <>
              <p className={styles.status}>
                <svg viewBox="0 0 24 24" aria-hidden="true" data-calm={calm}>
                  <circle cx="12" cy="12" r="11" />
                  <path d={calm ? 'M7 12.4l3.4 3.4L17 9' : 'M12 6.5V12l3.6 2.2'} />
                </svg>
                {client.title}
              </p>
              <p>{client.text}</p>
            </>
          ) : (
            <p>Nothing yet. PIOS is about to read this source.</p>
          )}
        </section>

        <section className={styles.team}>
          <h3>What the Codara team receives</h3>
          {report ? (
            <dl>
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
              <dt>Suggestion</dt>
              <dd>{report.suggestion}</dd>
            </dl>
          ) : (
            <p>{teamNote}</p>
          )}
        </section>
      </div>
    </section>
  )
}
