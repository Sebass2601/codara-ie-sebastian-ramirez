// The first page: the story of one reading, then what this is and what it cannot do. It must not hold any result.
import { Limits } from '../components/Limits'
import { SourceNote } from '../components/SourceNote'
import { Story } from '../components/Story'
import { run } from '../engine/run'
import type { ClientId } from '../engine/types'
import styles from './page.module.css'
import { savedCopy } from './savedCopy'

const CLIENT: ClientId = 'construction'

/** The page that opens first. */
export default function Page() {
  const contracts = savedCopy.contracts.filter(({ sector }) => sector === CLIENT)
  // The first run comes with the page, so the story is ready without waiting.
  const firstTrace = run({ copy: savedCopy, client: CLIENT, fault: 'lose-pages', guardOn: true })

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <strong>Source guard</strong>
        <span>A demo by Sebastian Ramirez, not an official Codara page</span>
      </header>

      <main>
        <Story client={CLIENT} contracts={contracts} firstTrace={firstTrace} />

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
              The pages are lost on purpose, on a saved copy, to show what the guard does. This first version checks one
              thing: whether contracts are missing.
            </p>
          </section>
        </div>
        <SourceNote source={savedCopy.source} />
      </main>
    </div>
  )
}
