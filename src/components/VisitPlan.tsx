'use client'
// Shows when the guard goes back to a text, and how much work that is after some time. The engine makes the calculation.
import { useState } from 'react'
import { CONCEPTS } from '../engine/concepts'
import { LAST_DAY, PLAN, visitsOnDay } from '../engine/schedule'
import { ConceptLink } from './ConceptLink'
import { FileLink } from './FileLink'
import styles from './VisitPlan.module.css'

const TEXTS_PER_DAY = 1000
const YEAR = 365
const SECONDS_OF_A_DAY = 86_400

const number = (value: number) => value.toLocaleString('en-GB')
const when = (hours: number) => (hours < 48 ? `${hours} h` : `${Math.round(hours / 24)} days`)

/** The plan of visits, and its work next to the simple way. */
export function VisitPlan() {
  const [day, setDay] = useState(YEAR)
  const work = (how: 'plan' | 'daily', on = day) => visitsOnDay({ day: on, textsPerDay: TEXTS_PER_DAY, how })
  const most = work('daily', YEAR)

  return (
    <section className={styles.plan} aria-labelledby="visits">
      <h2 id="visits">Thousands of texts, without endless work</h2>
      <p className={styles.lead}>
        A list is cheap to check: one reading covers everything in it. An article or a post must be opened one by one. So the guard
        waits twice as long after each visit, and it stops after {LAST_DAY} days. Search engines have the same problem, and call it a{' '}
        <ConceptLink concept={CONCEPTS.crawlBudget} />.
      </p>

      <ol className={styles.visits} aria-label="When the guard goes back to one text">
        {PLAN.map((hours) => (
          <li key={hours} data-visit={hours}>
            {when(hours)}
          </li>
        ))}
      </ol>

      <div className={styles.work}>
        <div>
          <label>
            <span>
              The guard has been working for <b>{day === 1 ? '1 day' : `${day} days`}</b>
            </span>
            <input type="range" min="1" max={YEAR} value={day} onChange={(event) => setDay(Number(event.target.value))} />
          </label>
          <dl>
            {[
              { how: 'daily' as const, name: 'Every hour on the first day, then once a day forever' },
              { how: 'plan' as const, name: 'Twice the wait after each visit' },
            ].map(({ how, name }) => (
              <div key={how} data-how={how}>
                <dt>{name}</dt>
                <dd>
                  <i style={{ width: `${(work(how) / most) * 100}%` }} />
                  <span>
                    <b>{number(work(how))}</b> visits that day
                    {how === 'plan' && `, one every ${Math.round(SECONDS_OF_A_DAY / work(how))} seconds`}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          <small>
            With {number(TEXTS_PER_DAY)} new texts a day, an invented number. The plan is a proposal, and this demo has no timer.{' '}
            <FileLink file="src/engine/schedule.ts" />
          </small>
        </div>

        <ul>
          <li>
            <b>Check before use.</b> If an alert is about to use a text, the guard goes back to it first, whatever its age.
          </li>
          <li>
            <b>Ask cheaply.</b> It asks “has it changed since my last visit?”. A website can answer with a short “no”. This is a{' '}
            <ConceptLink concept={CONCEPTS.conditional} />.
          </li>
          <li>
            <b>Say how old it is.</b> The client would see the date of the last visit. A change between two visits is seen late, and
            nobody should think otherwise.
          </li>
        </ul>
      </div>
    </section>
  )
}
