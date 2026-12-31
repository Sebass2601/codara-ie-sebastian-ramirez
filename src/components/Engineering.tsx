// Explains to a technical reader what really runs behind the page, and how it would fit in PIOS. It must not show a proposal as something that works here.
import type { ReactNode } from 'react'
import styles from './Engineering.module.css'
import { FileLink, REPOSITORY } from './FileLink'

const PIOS = 'https://www.codarasolutions.com/pios'
const CLOUD = 'https://codaracloud.com/llms.txt'

const RUNS = [
  {
    title: 'It reads a real source',
    text: 'The server asks the official gazette for its last seven days. If it does not answer, the page uses a saved copy and says so.',
    file: 'src/app/gazette.ts',
  },
  {
    title: 'A reader loses a part',
    text: 'We wrote it with a common mistake. It ends without an error, as in real life.',
    file: 'src/engine/gazetteReader.ts',
  },
  {
    title: 'The guard counts again',
    text: 'It goes through the same files with its own code, finds each missing notice and writes a report.',
    file: 'src/engine/gazetteGuard.ts',
  },
  {
    title: 'The page draws the result',
    text: 'The program groups the reports and answers with data. No result is written in the page.',
    file: 'src/engine/week.ts',
  },
]

type Fit = { what: string; here: string; there: string; basis: ReactNode }

const FITS: Fit[] = [
  {
    what: 'Where it sits',
    here: 'On its own, with invented clients.',
    there: 'Between the saved notes and the Intelligence Engine, with one guard for each client.',
    basis: (
      <>
        <Published url={PIOS}>Codara says</Published> that each organisation has its own database.
      </>
    ),
  },
  {
    what: 'What starts it',
    here: 'A visit to the page. Nothing runs at fixed hours.',
    there: 'The end of each reading. The engine waits until the guard opens the gate.',
    basis: 'We suppose that jobs at fixed hours read the sources.',
  },
  {
    what: 'What it remembers',
    here: 'Nothing. This page has no database.',
    there: 'The last update checked and the audit of each reading, in the database of that client.',
    basis: (
      <>
        We suppose PostgreSQL, because <Published url={CLOUD}>Codara Cloud</Published> offers it. The tables are a proposal. Only the tests run them:{' '}
        <FileLink file="db/schema.sql" />
      </>
    ),
  },
  {
    what: 'Who gets the report',
    here: 'Nobody. It is a draft on the screen.',
    there: 'The Codara team. The client only sees the state of its topic, and still decides.',
    basis: (
      <>
        <Published url={PIOS}>Codara says</Published> that a person confirms or dismisses each signal.
      </>
    ),
  },
]

/** What runs today, and the way from here to PIOS. */
export function Engineering() {
  return (
    <section className={styles.engineering} aria-labelledby="engineering">
      <h2 id="engineering">The engineering behind it</h2>
      <p className={styles.lead}>
        This is not only a web page. Behind it, <b>a real program in TypeScript</b> reads, compares and reports. The page only draws
        what that program finds.
      </p>

      <h3>What really runs in the week at Codara</h3>
      <ol className={styles.runs}>
        {RUNS.map(({ title, text, file }) => (
          <li data-runs={file} key={file}>
            <b>{title}</b>
            <span>{text}</span>
            <FileLink file={file} />
          </li>
        ))}
      </ol>
      <h4>Check it yourself</h4>
      <ul className={styles.check} data-check>
        <li>
          <b>See the data:</b> open{' '}
          <a href="/api/week" target="_blank" rel="noreferrer">
            what the program sends to the page
          </a>
          , before it has any design.
        </li>
        <li>
          <b>Read the code:</b> the story uses <FileLink file="src/engine/guard.ts" />, with saved copies of real contracts.
        </li>
        <li>
          <b>Run it:</b> download the project from{' '}
          <a href={REPOSITORY} target="_blank" rel="noreferrer">
            GitHub
          </a>
          . <code>npm test</code> runs all the tests, and <code>npm run drill</code> runs the drill.
        </li>
      </ul>

      <h3>How it would fit in the real PIOS</h3>
      <p className={styles.text}>
        The guard does not depend on this page, so it could run as one more job inside PIOS. We have not seen the inside of PIOS. This
        is a proposal, based on what Codara has published.
      </p>
      <table className={styles.fits}>
        <thead>
          <tr>
            <td />
            <th scope="col">On this page</th>
            <th scope="col">In the real PIOS</th>
            <th scope="col">What we base it on</th>
          </tr>
        </thead>
        <tbody>
          {FITS.map(({ what, here, there, basis }) => (
            <tr data-fits={what} key={what}>
              <th scope="row">{what}</th>
              <td data-label="On this page">{here}</td>
              <td data-label="In the real PIOS">{there}</td>
              <td data-label="What we base it on">{basis}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function Published({ url, children }: { url: string; children: ReactNode }) {
  return (
    <a href={url} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}
