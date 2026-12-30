'use client'
// Lets a person lose items of a source, and see what the client would be told. The engine makes the calculation.
import { useState } from 'react'
import { percent } from '../engine/format'
import { ALERT_FROM, PIOS_EXAMPLE, readSignal, type Signal } from '../engine/signal'
import styles from './GapImpact.module.css'
import { Square } from './Square'

const { published, usual, url } = PIOS_EXAMPLE
const limit = usual * ALERT_FROM

// Each row holds one usual week, so that the rows show how unusual this week is.
const rows = Array.from({ length: published / usual }, (_, row) => Array.from({ length: usual }, (_, column) => row * usual + column))
const LABELS: Record<number, string> = { 1: `Usual week: ${usual}`, [ALERT_FROM]: `Alert from: ${limit}`, [rows.length]: `This week: ${published}` }

/** What each side tells the client, with the reason. */
function says({ arrived, verdict }: Signal, guard: boolean) {
  const missing = published - arrived
  if (verdict === 'alert') {
    const rest = missing === 0 ? 'Nothing is missing.' : `The guard also recovers the ${missing} that did not arrive.`
    return { title: 'The alert goes out', text: `${arrived} items arrived, and ${limit} are enough.${guard ? ` ${rest}` : ''}` }
  }
  if (verdict === 'quiet') return { title: 'No alert', text: `Only ${arrived} items arrived, and an alert needs ${limit}. It looks like a quiet week, so nobody is warned.` }
  return { title: 'Wait, something is missing', text: `The guard knows that ${missing} items are missing, so it does not trust the count. It recovers them first.` }
}

/** The effect of a gap on an alert that counts. It opens with the completeness that the engine measured in the first story. */
export function GapImpact({ measured }: { measured: number }) {
  const [arrived, setArrived] = useState(Math.round(measured * published))
  const signal = (audited: boolean) => readSignal({ published, usual, completeness: arrived / published, audited })

  return (
    <section className={styles.impact} aria-labelledby="impact">
      <h2 id="impact">Why a gap matters: PIOS can miss an alert</h2>
      <p>
        PIOS raises an alert when a topic grows faster than usual. In its <a href={url}>public example</a>, {published} news items
        arrive in 7 days, when {usual} are usual. If part of them never arrives, the number can look normal, and nobody is warned.
      </p>

      <div className={styles.panel}>
        <div>
          <h3>What arrives from the source</h3>
          <div className={styles.items} role="img" aria-label={`${arrived} of ${published} news items arrived. ${usual} are usual, and an alert needs ${limit}.`}>
            {rows.map((row, index) => (
              <div key={index} className={styles.row} data-limit={index + 1 === ALERT_FROM || undefined}>
                {row.map((item) => (
                  <Square key={item} shape={item < arrived ? 'fine' : 'missing'} />
                ))}
                <span>{LABELS[index + 1]}</span>
              </div>
            ))}
          </div>
          <label>
            <span>
              <b>{arrived}</b> of {published} news items arrived. The hollow ones are lost. Move the control to see what changes.
            </span>
            <input type="range" min="0" max={published} value={arrived} onChange={(event) => setArrived(Number(event.target.value))} />
          </label>
        </div>

        <div>
          <h3>What the client is told</h3>
          <dl aria-live="polite">
            {[false, true].map((guard) => {
              const result = signal(guard)
              const { title, text } = says(result, guard)
              return (
                <div key={String(guard)} data-verdict={result.verdict}>
                  <dt>{guard ? 'With the guard' : 'Without the guard'}</dt>
                  <dd>
                    <b>{title}</b>
                    {text}
                  </dd>
                </div>
              )
            })}
          </dl>
        </div>
      </div>

      <small>
        It opens with the gap of the first story, where {percent(measured)} arrived. That an alert needs {ALERT_FROM} times the usual
        number is our assumption.
      </small>
    </section>
  )
}
