// Explains the design to a technical reader: what we suppose about PIOS, why the design can be trusted, and its concepts. It must not hold any result.
import { CONCEPTS } from '../engine/concepts'
import { ConceptLink } from './ConceptLink'
import styles from './Engineering.module.css'
import { FileLink } from './FileLink'

const PIOS = 'https://www.codarasolutions.com/pios'
const COMPARED = 'https://www.codarasolutions.com/comparativas/pios-vs-seguimiento-de-medios'
const CLOUD = 'https://codaracloud.com/llms.txt'

const BASIS = [
  { what: 'It reads press, social media, official gazettes and websites.', so: 'The guard needs one check for lists, and another for texts.', from: 'Page of PIOS', url: PIOS },
  { what: 'It keeps what it reads, with date and version.', so: 'The guard has an old version to compare with, and can say where each note comes from.', from: 'PIOS and media monitoring', url: COMPARED },
  { what: 'Each organisation has its own database and its own storage.', so: 'One guard for each client. The tests also run it for a second invented client, with other contracts.', from: 'Page of PIOS', url: PIOS },
  { what: 'Its Intelligence Engine compares new signals with the usual numbers.', so: 'A gap can hide an alert, so the audit goes before the engine.', from: 'Page of PIOS', url: PIOS },
  { what: 'A person confirms or dismisses each signal, and the reason is recorded.', so: 'The guard marks and recovers. It never decides for the client.', from: 'Page of PIOS', url: PIOS },
]

type Mistake = { file: string; breaks: string; what: string }
type Props = { gateRule: string; modelRules: string; mistakes: Mistake[] }

/** The design of the guard, for a reader who builds software. */
export function Engineering({ gateRule, modelRules, mistakes }: Props) {
  return (
    <section className={styles.engineering} aria-labelledby="engineering">
      <h2 id="engineering">The engineering behind it</h2>
      <p className={styles.lead}>
        The guard is an audit between the programs that read and the engine that decides. One rule holds it together:{' '}
        <b>nothing is “complete” without proof</b>. The program follows that rule, the database enforces it, and a model of the
        design is searched for any way to break it.
      </p>

      <div className={styles.proofs}>
        <div>
          <h3>The database refuses</h3>
          <p>
            A real PIOS would keep an audit of each reading. This rule is inside PostgreSQL, so a mistake in the program cannot open
            the gate. The tests run the same audit in the program and in a real PostgreSQL, and both must agree.
          </p>
          <pre tabIndex={0} aria-label="The rule of the database">
            <code>{gateRule}</code>
          </pre>
          <p className={styles.files}>
            <FileLink file="db/schema.sql" /> <FileLink file="db/audit.sql" /> <FileLink file="db/ledger.test.ts" />
          </p>
        </div>
        <div>
          <h3>The design is checked, not only the code</h3>
          <p>
            A source can publish while PIOS reads, or stop answering during a recovery. A test tries some of those moments. TLA+
            tries every order in which they can happen, in a small model of the guard. This is{' '}
            <ConceptLink concept={CONCEPTS.modelChecking} />, and Codara does it with Codara Studio.
          </p>
          <pre tabIndex={0} aria-label="The rules of the model">
            <code>{modelRules}</code>
          </pre>
          <p className={styles.files}>
            <FileLink file="verification/SourceGuard.tla" /> <FileLink file="verification/check.sh" />
          </p>
        </div>
      </div>

      <h3>The mistakes that the model must find</h3>
      <p className={styles.text}>
        A check that never fails proves nothing. So each of these mistakes is put into the model on purpose, and it must break the
        rule next to it.
      </p>
      <ul className={styles.mistakes}>
        {mistakes.map(({ file, breaks, what }) => (
          <li key={file} data-mistake={file}>
            <span>{what}</span>
            <code>{breaks}</code>
            <FileLink file={file} short />
          </li>
        ))}
      </ul>

      <h3>What we know about PIOS, and what we suppose</h3>
      <p className={styles.text}>
        We have not seen the inside of PIOS. The design uses only what Codara has published, and this is what follows from each
        thing.
      </p>
      <table className={styles.basis}>
        <thead>
          <tr>
            <th scope="col">What Codara says</th>
            <th scope="col">What it means for the guard</th>
            <th scope="col">Where it says so</th>
          </tr>
        </thead>
        <tbody>
          {BASIS.map(({ what, so, from, url }) => (
            <tr key={what}>
              <td>{what}</td>
              <td>{so}</td>
              <td>
                <a href={url} target="_blank" rel="noreferrer">
                  {from}
                </a>
              </td>
            </tr>
          ))}
          <tr>
            <td>
              <b>We suppose</b> that jobs at fixed hours read the sources, and that the notes are in PostgreSQL.
            </td>
            <td>The guard is one more job, with a few more tables in the same database.</td>
            <td>
              Codara runs its own products on{' '}
              <a href={CLOUD} target="_blank" rel="noreferrer">
                Codara Cloud
              </a>
              , which offers both
            </td>
          </tr>
        </tbody>
      </table>

      <h3>The names behind each step</h3>
      <p className={styles.text}>None of these ideas is ours. Each one links to the standard, the book or the team that explains it.</p>
      <dl className={styles.concepts}>
        {Object.values(CONCEPTS).map((concept) => (
          <div key={concept.name} data-concept={concept.name}>
            <dt>
              <ConceptLink concept={concept} />
            </dt>
            <dd>
              {concept.means} <span>{concept.here}</span>
              <small>{concept.source}</small>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
