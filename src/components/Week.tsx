'use client'
// Shows a week of reports as the Codara team would see it. It must not name any client, or say "live" when it is a copy.
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { WeekAnswer } from '../app/api/week/route'
import type { readerLines } from '../app/realCode'
import type { ReadWeek } from '../app/week'
import type { REHEARSALS } from '../engine/drill'
import { dayAndHour } from '../engine/format'
import { failedFormats, type Week as WeekOfReports, type WeekDay } from '../engine/week'
import { arrivesAt, mapOf } from '../engine/weekMap'
import { tellWeek, type Show } from '../engine/weekStory'
import { ConceptLink } from './ConceptLink'
import { DrillLab } from './DrillLab'
import { FileLink } from './FileLink'
import { TURN_MS } from './fly'
import { GuardDrill } from './GuardDrill'
import { Lanes } from './Lanes'
import story from './Story.module.css'
import styles from './Week.module.css'
import { WeekMap } from './WeekMap'

/** Where the week on the screen comes from. "calm" is a live week in which nothing was lost. */
type Kind = 'waiting' | 'live' | 'copy' | 'calm'
type Code = ReturnType<typeof readerLines>

const GAZETTE = 'https://www.boe.es/datosabiertos/'
const PATIENCE_MS = 12_000

const weekday = (date: string) =>
  new Date(date).toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' })
const count = (number: number) => number.toLocaleString('en-GB')

/** What the two drills need from the server: their rehearsals, and real tests of the reader as text. */
export type Drills = { rehearsals: typeof REHEARSALS; code: string }

type Props = { saved: ReadWeek; code: Code; drill: Drills; onBack: () => void; onDone: () => void }

/** The week of a member of the team, one scene at a time. It begins when a person presses the reader. */
export function Week({ saved, code, drill, onBack, onDone }: Props) {
  // Until somebody reads, the saved week only says how many scenes there are.
  const [read, setRead] = useState<ReadWeek & { kind: Kind }>({ ...saved, kind: 'waiting' })
  const [asking, setAsking] = useState(false)
  const [index, setIndex] = useState(0)
  const left = useRef<AbortController>(null)
  const title = useRef<HTMLHeadingElement>(null)

  const { kind, readAt, week } = read
  const waiting = kind === 'waiting'
  const scenes = tellWeek(week)
  const { show, headline, text, how } = scenes[index]
  const last = scenes.length - 1

  // If the person opens another part, nobody needs the answer.
  useEffect(() => () => left.current?.abort(), [])
  // The button that was pressed is gone, so the focus goes to the new headline.
  useEffect(() => {
    if (!waiting) title.current?.focus({ preventScroll: true })
  }, [waiting])

  async function readGazette() {
    if (asking) return
    setAsking(true)
    left.current = new AbortController()
    const next = await askGazette(saved, left.current.signal)
    if (left.current.signal.aborted) return
    setRead(next)
    setAsking(false)
    setIndex(1)
  }

  return (
    <section className={`${story.story} ${styles.week}`} aria-label="One week at Codara">
      <div className={story.top}>
        <div className={story.words} aria-live="polite">
          <h1 tabIndex={-1} ref={title} key={`title ${index}`} data-enter="1">
            {headline}
          </h1>
          {show === 'drill' ? (
            <DrillSource readAt={saved.readAt} />
          ) : show === 'guard' ? (
            <GuardSource />
          ) : (
            <SourceLine kind={kind} readAt={readAt} />
          )}
          <p key={`text ${index}`} data-enter="2">
            {text}
          </p>
        </div>
        <aside className={story.how}>
          <div data-enter="3" key={index}>
            <h2>{how.title}</h2>
            <p>{how.text}</p>
            <p className={story.script}>
              <span>
                Concept: <ConceptLink concept={how.concept} />
              </span>
              <span>
                Code: <FileLink file={how.script.file} short />
              </span>
              <span>{how.script.does}</span>
            </p>
          </div>
        </aside>
      </div>

      <div className={story.controls}>
        <button type="button" className={story.button} onClick={() => (index === 0 ? onBack() : setIndex(index - 1))}>
          Back
        </button>
        {index === last ? (
          <button type="button" className={story.main} onClick={onDone}>
            Next: Engineering
          </button>
        ) : (
          <button type="button" className={story.main} aria-disabled={asking} onClick={() => (index === 0 ? readGazette() : setIndex(index + 1))}>
            {index > 0 ? 'Next' : asking ? 'Reading the gazette' : 'Read the gazette'}
          </button>
        )}
        <div className={story.acts}>
          <div className={story.act} data-now>
            <ol>
              {scenes.map((_, number) => (
                <li key={number}>
                  <button
                    type="button"
                    aria-label={`Step ${number + 1} of ${scenes.length}`}
                    aria-current={number === index ? 'step' : undefined}
                    data-seen={number < index || undefined}
                    onClick={() => setIndex(number)}
                    disabled={waiting || asking}
                  />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      {show === 'drill' ? (
        <DrillLab rehearsals={drill.rehearsals.reader} code={drill.code} thisWeek={failedFormats(week)} />
      ) : show === 'guard' ? (
        <GuardDrill rehearsals={drill.rehearsals.guard} />
      ) : (
        <div className={styles.room}>
          <WeekMap show={show} week={week} asking={asking} onAsk={readGazette} />
          {show !== 'ask' && <WeekPanel show={show} week={week} code={code} />}
        </div>
      )}
    </section>
  )
}

// The live week. If it does not answer, or if it lost nothing, the saved one tells the story and the page says so.
async function askGazette(saved: ReadWeek, left: AbortSignal): Promise<ReadWeek & { kind: Kind }> {
  try {
    const response = await fetch('/api/week', { signal: AbortSignal.any([left, AbortSignal.timeout(PATIENCE_MS)]) })
    const answer: WeekAnswer = await response.json()
    if (answer.kind !== 'live') return { ...saved, kind: 'copy' }
    return answer.week.reports.length > 0 ? answer : { ...saved, kind: 'calm' }
  } catch {
    return { ...saved, kind: 'copy' }
  }
}

/** Says what is real, what is live and what is invented, in every scene. */
export function SourceLine({ kind, readAt }: { kind: Kind; readAt: string }) {
  const when = dayAndHour(readAt)
  return (
    <p className={styles.source} data-kind={kind}>
      <b>{kind === 'live' ? 'The gazette is real and live. The clients are invented.' : 'The gazette is real. The clients are invented.'}</b>{' '}
      {kind === 'live' && `Read on ${when} from `}
      {kind === 'copy' && `It did not answer in time, so this is a copy of ${when} from `}
      {kind === 'calm' && `This live week lost nothing, so this is a copy of ${when} from `}
      {kind === 'waiting' && 'The notices come from '}
      <a href={GAZETTE} target="_blank" rel="noreferrer">
        its open data
      </a>
      . The reader is ours, with a common mistake.
    </p>
  )
}

/** Says what the drill uses, and whose reader it tests. */
export function DrillSource({ readAt }: { readAt: string }) {
  return (
    <p className={styles.source}>
      <b>Every drill uses a saved copy.</b> No live source and no client is touched. The real week is a copy of {dayAndHour(readAt)} from{' '}
      <a href={GAZETTE} target="_blank" rel="noreferrer">
        the open data of the gazette
      </a>
      . The reader is ours, and not the real one of PIOS.
    </p>
  )
}

/** Says what the drill of the guard uses, and which part of it is invented. */
export function GuardSource() {
  return (
    <p className={styles.source}>
      <b>Every drill uses a saved copy.</b> No live source and no client is touched. The contracts are real. The article, the post and
      the gazette of this drill are invented examples.
    </p>
  )
}

type PanelProps = { show: Show; week: WeekOfReports; code: Code }

/** The week on the left, and on the right what the team does with it. Dark, because it is inside Codara. */
export function WeekPanel({ show, week, code }: PanelProps) {
  // How many are still lost at this moment of the story.
  const left = ({ lost, lostOnce, lostAfter }: Pick<WeekDay, 'lost' | 'lostOnce' | 'lostAfter'>) =>
    show === 'first' ? lostOnce : show === 'solved' || show === 'better' ? lostAfter : lost
  // Before the guard compares, nobody knows that something is lost.
  const compared = show !== 'read'
  // The squares change when the ones of the map have landed, and not before.
  const { trips, inTest } = mapOf(show, week)
  const wait = { '--wait': `${Math.max(...['pios-1', 'test', 'team'].map((stop) => arrivesAt(stop, trips))) * TURN_MS}ms` } as CSSProperties

  return (
    <div className={styles.panel} style={wait}>
      <div>
        <h2>
          What the gazette published <span>One square is one notice</span>
        </h2>
        <ul className={styles.days}>
          {week.days.map((day) => (
            <li key={day.date}>
              <b>{weekday(day.date)}</b>
              {day.published === null ? (
                <span className={styles.none}>No gazette on this day</span>
              ) : (
                <>
                  <Notices published={day.published} lost={day.lost} left={left(day)} compared={compared} />
                  <span className={styles.count} key={show}>
                    {compared ? `${count(left(day))} of ${count(day.published)} lost` : `${count(day.published)} notices`}
                  </span>
                </>
              )}
            </li>
          ))}
        </ul>
        <p className={styles.total} key={show}>
          {compared ? (
            <>
              <b>{count(left(week))}</b> of {count(week.published)} notices lost{inTest && ' in the test'}
            </>
          ) : (
            <>
              <b>{count(week.published)}</b> notices published
            </>
          )}
        </p>
      </div>
      <div className={styles.side} key={show} data-enter="2">
        <Side show={show} week={week} code={code} />
      </div>
    </div>
  )
}

function Notices({ published, lost, left, compared }: { published: number; lost: number; left: number; compared: boolean }) {
  const state = (index: number) =>
    !compared ? 'published' : index < published - lost ? 'arrived' : index < published - left ? 'recovered' : 'lost'
  return (
    <span className={styles.notices} aria-hidden="true">
      {Array.from({ length: published }, (_, index) => (
        <i key={index} data-notice={state(index)} />
      ))}
    </span>
  )
}

function Side({ show, week, code }: PanelProps) {
  const { reports, patterns, pioses, examples, lost, lostOnce, lostAfter } = week
  const [pattern] = patterns

  if (show === 'read') {
    return (
      <>
        <h2>What each PIOS saved</h2>
        <p className={styles.big}>
          {count(week.published - lost)}
          <span>notices</span>
        </p>
        <p>Each PIOS tells its client that it is up to date. In real life, nobody puts these two numbers side by side.</p>
      </>
    )
  }

  if (show === 'reports') {
    return (
      <>
        <h2>Reports to the Codara team</h2>
        <div className={styles.inbox}>
          {Array.from({ length: pioses }, (_, index) => (
            <div key={index}>
              <h3>
                PIOS {index + 1} <span>(invented example)</span>
              </h3>
              <ul>
                {reports
                  .filter(({ pios }) => pios === index + 1)
                  .map((report) => (
                    <li key={report.date} data-report>
                      {weekday(report.date)} <b>{count(report.lost)} lost</b>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </>
    )
  }

  if (show === 'pattern') {
    return (
      <>
        <h2>The failure that repeats</h2>
        <p className={styles.gather} aria-hidden="true">
          {reports.map((report, index) => (
            <i key={index} style={{ '--place': index } as CSSProperties} />
          ))}
        </p>
        <p className={styles.big}>
          {count(pattern.reports)} times<span>the same failure</span>
        </p>
        <dl>
          <dt>Who reported it</dt>
          <dd>
            {pattern.pioses} PIOSs, on {pattern.days} days. The report does not say whose they are.
          </dd>
          <dt>What the guard suggests</dt>
          <dd>{pattern.solution}</dd>
        </dl>
      </>
    )
  }

  if (show === 'cause') {
    return (
      <>
        <h2>The line with the mistake</h2>
        <Line code={code.mistake} bad />
        <Lanes reader="mistake" howMany={2} />
        {examples.length > 0 && (
          <>
            <h2>Some of the laws that it loses</h2>
            <ul className={styles.laws} lang="es">
              {examples.map(({ id, title, url }) => (
                <li key={id}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </>
    )
  }

  if (show === 'first') {
    return (
      <>
        <h2>The first correction</h2>
        <Line code={code.first} />
        <Lanes reader="first" howMany={3} />
        <p className={styles.big}>
          {count(lostOnce)}
          <span>still lost, of {count(lost)}</span>
        </p>
        <p>The guard closes the gate again, and says what is missing.</p>
      </>
    )
  }

  if (show === 'solved') {
    return (
      <>
        <h2>{lostOnce > 0 ? 'The second correction' : 'The correction'}</h2>
        <Line code={lostOnce > 0 ? code.second : code.first} />
        <Lanes reader={lostOnce > 0 ? 'second' : 'first'} howMany={lostOnce > 0 ? 3 : 2} />
        <p className={styles.big}>
          {count(lostAfter)}
          <span>lost, of {count(week.published)}</span>
        </p>
        <p>{lostAfter === 0 ? 'The guard opens the gate.' : 'The gate stays closed.'}</p>
      </>
    )
  }

  return (
    <>
      <h2>What I would do in a normal week</h2>
      <ol className={styles.work}>
        <li>
          <b>Read the reports</b> and look for what repeats.
        </li>
        <li>
          <b>Find the cause</b> in the software, and not in the client.
        </li>
        <li>
          <b>Correct it with the team</b>, until the guard finds nothing missing.
        </li>
        <li>
          <b>Turn the failure into a drill</b>, and give the better PIOS to every client.
        </li>
      </ol>
    </>
  )
}

function Line({ code, bad = false }: { code: string; bad?: boolean }) {
  return (
    <pre className={styles.line} data-bad={bad || undefined} tabIndex={0} aria-label="Code of the reader">
      <code>{code}</code>
    </pre>
  )
}
