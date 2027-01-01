// The first page: the five parts, and below them the source and what is real. Both stay in sight in every part. It must not hold any result.
import { Journey } from '../components/Journey'
import { SourceNote } from '../components/SourceNote'
import { REHEARSALS } from '../engine/drill'
import styles from './page.module.css'
import { contracts, plays } from './plays'
import { codeOfTests, readerLines } from './realCode'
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
            code: codeOfTests(['the corrected reader passes every rehearsal', 'the first correction fails with a department alone and the week']),
          }}
        />
        <SourceNote source={savedCopy.source} />
        <p className={styles.honest}>
          This is a small imitation, not the real PIOS. The contracts and the gazette are real, and the clients are invented. In the
          story, every failure is made on purpose on a saved copy. In the week at Codara, a reader that we wrote loses the notices.
        </p>
      </main>
    </div>
  )
}
