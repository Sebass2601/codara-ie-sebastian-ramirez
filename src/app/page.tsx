// The first page: the story of one reading, then what this is and what it cannot do. It must not hold any result.
import { Limits } from '../components/Limits'
import { SourceNote } from '../components/SourceNote'
import { Story } from '../components/Story'
import { run } from '../engine/run'
import type { ClientId, Fault } from '../engine/types'
import styles from './page.module.css'
import { examples, savedCopy } from './savedCopy'

const CLIENT: ClientId = 'construction'

/** The page that opens first. */
export default function Page() {
  const contracts = savedCopy.contracts.filter(({ sector }) => sector === CLIENT)
  // The first runs come with the page, so each story is ready without waiting.
  const firstRun = (fault: Fault) => run({ copy: savedCopy, examples, client: CLIENT, fault, guardOn: true })
  const firstTraces = {
    'lose-pages': firstRun('lose-pages'),
    'changed-article': firstRun('changed-article'),
    'deleted-post': firstRun('deleted-post'),
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <strong>Source guard</strong>
        <span>A demo by Sebastian Ramirez, not an official Codara page</span>
      </header>

      <main>
        <Story client={CLIENT} contracts={contracts} firstTraces={firstTraces} />

        <div className={styles.about}>
          <section aria-labelledby="limits">
            <h2 id="limits">What the guard cannot catch</h2>
            <Limits />
          </section>
          <section aria-labelledby="about">
            <h2 id="about">What you are looking at</h2>
            <p>
              This is a small imitation, made as an internship exercise. It is not the real PIOS. The contracts are real
              and public, and &quot;open&quot; is the status that the source gave them. The clients are invented.
            </p>
            <p>
              Everything that fails here is broken on purpose, on saved copies, to show what the guard does. The article
              and the post are invented examples too.
            </p>
          </section>
        </div>
        <SourceNote source={savedCopy.source} />
      </main>
    </div>
  )
}
