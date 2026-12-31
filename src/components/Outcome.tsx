// Shows the two sides of the same moment: what the client sees, and what the Codara team receives.
import type { Moment } from '../engine/story'
import styles from './Outcome.module.css'
import { ReportFacts } from './ReportFacts'

/** The client's message in a light panel, and the team's report in a dark one. */
export function Outcome({ scene, ask }: { scene: Moment; ask: string }) {
  const { client, clientState, report, teamNote } = scene
  const calm = clientState === null || clientState === 'complete' || clientState === 'corrected'

  return (
    <section className={styles.outcome}>
      <h2>
        What each one would see in PIOS in this step of: <b>{ask}</b>
      </h2>
      <div className={styles.sides}>
        <section className={styles.client}>
          <h3>What the client sees in the PIOS dashboard</h3>
          {client ? (
            <div data-enter="1" key={`${client.title} ${client.text}`}>
              <p className={styles.status}>
                <svg viewBox="0 0 24 24" aria-hidden="true" data-calm={calm}>
                  <circle cx="12" cy="12" r="11" />
                  <path d={calm ? 'M7 12.4l3.4 3.4L17 9' : 'M12 6.5V12l3.6 2.2'} />
                </svg>
                {client.title}
              </p>
              <p>{client.text}</p>
            </div>
          ) : (
            <p>Nothing yet. PIOS is about to read this source.</p>
          )}
        </section>

        <section className={styles.team}>
          <h3>What the Codara team receives</h3>
          <div data-enter="2" key={report ? 'report' : teamNote}>
            {report ? <ReportFacts report={report} /> : <p>{teamNote}</p>}
          </div>
        </section>
      </div>
    </section>
  )
}
