// The first page: the story, the engineering, the limits, the next steps and the source. It must not hold any result.
import { Engineering } from '../components/Engineering'
import { Growth } from '../components/Growth'
import { Journey } from '../components/Journey'
import { Limits } from '../components/Limits'
import { SourceNote } from '../components/SourceNote'
import { REHEARSALS } from '../engine/drill'
import styles from './page.module.css'
import { contracts, plays } from './plays'
import { codeOfTests, gateRule, modelRules, plantedMistakes, readerLines } from './realCode'
import { savedCopy } from './savedCopy'
import { savedWeek } from './week'

/** The page that opens first. */
export default function Page() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <strong>
          {/* The name follows it, so a screen reader can skip the picture. */}
          <img src="/icon.svg" alt="" width={26} height={26} />
          Source guard
        </strong>
        <span>A demo by Sebastian Ramirez, not an official Codara page</span>
      </header>

      <main>
        <Journey
          contracts={contracts}
          written={savedCopy.source.listWrittenAt}
          plays={plays}
          savedWeek={savedWeek}
          code={readerLines()}
          drill={{
            rehearsals: REHEARSALS,
            code: codeOfTests(['every rehearsal passes with the guard', 'only "break nothing" passes without the guard']),
          }}
        />
        <Engineering gateRule={gateRule()} modelRules={modelRules()} mistakes={plantedMistakes()} />

        <section className={styles.limits} aria-labelledby="limits">
          <h2 id="limits">What the guard cannot catch</h2>
          <Limits />
        </section>
        <section className={styles.limits} aria-labelledby="growth">
          <h2 id="growth">How it can grow</h2>
          <p>These are four next steps to work with more clients and more sources. None of them is built yet, but each one starts from a part that already exists.</p>
          <Growth />
        </section>
        <SourceNote source={savedCopy.source} />
        <p className={styles.honest}>
          This is a small imitation, not the real PIOS. The contracts and the gazette are real, and the clients are invented. In the
          story, every failure is made on purpose on a saved copy. In the week at Codara, a reader that we wrote loses the notices.
        </p>
      </main>
    </div>
  )
}
