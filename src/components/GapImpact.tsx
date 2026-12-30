'use client'
// Lets a person move the completeness of a reading and see what an alert would conclude. The engine makes the calculation.
import { useState } from 'react'
import { percent } from '../engine/format'
import { ALERT_FROM, PIOS_EXAMPLE, readSignal, type Signal } from '../engine/signal'
import styles from './GapImpact.module.css'

const { published, usual, url } = PIOS_EXAMPLE
const place = (items: number) => `${(items / published) * 100}%`

const SAYS: Record<Signal['verdict'], { title: string; text: string }> = {
  alert: { title: 'The alert goes out', text: 'What arrived is already enough to prove it.' },
  quiet: { title: 'No alert', text: 'The number looks normal, so nobody looks.' },
  'cannot say': { title: 'The alert waits', text: 'The reading is not complete, so a low number proves nothing. The guard recovers it first.' },
}

/** The effect of a gap on an alert that counts. It opens with the completeness that the engine measured in the first story. */
export function GapImpact({ measured }: { measured: number }) {
  const [share, setShare] = useState(Math.floor(measured * 100))
  const signal = (audited: boolean) => readSignal({ published, usual, completeness: share / 100, audited })
  const [without, guarded] = [signal(false), signal(true)]

  return (
    <section className={styles.impact} aria-labelledby="impact">
      <div>
        <h2 id="impact">Why a gap matters: PIOS can miss an alert</h2>
        <p>
          PIOS raises an alert when a topic grows faster than usual. In its <a href={url}>public example</a>, {published} news
          items arrive in 7 days, when {usual} are usual. If part of them never arrives, the number can look normal, and nobody is warned.
          Move the control to see it.
        </p>
        <label>
          <span>
            How much of the source arrived: <b>{share}%</b>
          </span>
          <input type="range" min="0" max="100" value={share} onChange={(event) => setShare(Number(event.target.value))} />
        </label>
        <small>
          It opens at {percent(measured)}, the part that arrives in the first story. That an alert goes out from {ALERT_FROM}{' '}
          times the usual number is our assumption.
        </small>
      </div>

      <div className={styles.result}>
        <div className={styles.scale} role="img" aria-label={`${without.arrived} items arrived, ${usual} are usual, and an alert needs ${usual * ALERT_FROM}`}>
          <i className={styles.bar} data-verdict={without.verdict} style={{ width: place(without.arrived) }} />
          <i className={styles.mark} style={{ left: place(usual) }}>
            <span>Usual: {usual}</span>
          </i>
          <i className={styles.mark} style={{ left: place(usual * ALERT_FROM) }}>
            <span>Alert: {usual * ALERT_FROM}</span>
          </i>
        </div>
        <p className={styles.count}>
          <b>{without.arrived}</b> items arrived, {Number(without.times.toFixed(1))} times the usual number
        </p>
        <dl aria-live="polite">
          {[
            { who: 'Without the guard', verdict: without.verdict },
            { who: 'With the guard', verdict: guarded.verdict },
          ].map(({ who, verdict }) => (
            <div key={who} data-verdict={verdict}>
              <dt>{who}</dt>
              <dd>
                <b>{SAYS[verdict].title}</b>
                {SAYS[verdict].text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
