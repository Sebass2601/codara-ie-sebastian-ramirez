// The first page: the story, the drill, then what the guard cannot do and where the data comes from. It must not hold any result.
import { DrillLab } from '../components/DrillLab'
import { Journey } from '../components/Journey'
import { Limits } from '../components/Limits'
import { SourceNote } from '../components/SourceNote'
import { REHEARSALS } from '../engine/drill'
import styles from './page.module.css'
import { contracts, plays } from './plays'
import { codeOfTests } from './realTests'
import { savedCopy } from './savedCopy'

/** The page that opens first. */
export default function Page() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <strong>Source guard</strong>
        <span>A demo by Sebastian Ramirez, not an official Codara page</span>
      </header>

      <main>
        <Journey contracts={contracts} plays={plays} />
        <DrillLab
          rehearsals={REHEARSALS}
          code={codeOfTests(['every rehearsal passes with the guard', 'only "break nothing" passes without the guard'])}
        />

        <section className={styles.limits} aria-labelledby="limits">
          <h2 id="limits">What the guard cannot catch</h2>
          <Limits />
        </section>
        <SourceNote source={savedCopy.source} />
        <p className={styles.honest}>
          This is a small imitation, not the real PIOS. The contracts are real, the clients are invented, and every
          failure is made on purpose on a saved copy.
        </p>
      </main>
    </div>
  )
}
