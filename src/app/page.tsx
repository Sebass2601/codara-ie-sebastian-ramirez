// The first page: what this is, what it is not, and the real data behind it. It must not show any result.
import data from '../../data/contracts.json'
import { ContractsByHour } from '../components/ContractsByHour'
import { SourceNote } from '../components/SourceNote'
import styles from './page.module.css'

/** The page that opens first. */
export default function Page() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <strong>Source guard</strong>
        <span>A demo by Sebastian Ramirez</span>
      </header>

      <main>
        <section className={styles.hero}>
          <div>
            <h1>Is the information complete, unchanged and still there?</h1>
            <p className={styles.lead}>
              A client may be deciding on information that is incomplete, has changed or no longer exists, and nobody
              knows. This demo will show how to notice.
            </p>
            <p className={styles.status}>The interactive part is being built.</p>
          </div>
          <ContractsByHour contracts={data.contracts} />
        </section>

        <section className={styles.about} aria-labelledby="about">
          <h2 id="about">What you are looking at</h2>
          <p>
            This is a small imitation, made as an internship exercise. It is not the real PIOS or an official Codara
            page. The contracts are real and public. The clients are invented.
          </p>
          <SourceNote source={data.source} />
        </section>
      </main>
    </div>
  )
}
