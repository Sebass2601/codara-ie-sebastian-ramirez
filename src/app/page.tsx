// The first page: the story, the effect of a gap, the drill, the engineering, the limits and the source. It must not hold any result.
import { DrillLab } from '../components/DrillLab'
import { Engineering } from '../components/Engineering'
import { GapImpact } from '../components/GapImpact'
import { Journey } from '../components/Journey'
import { Limits } from '../components/Limits'
import { SourceNote } from '../components/SourceNote'
import { VisitPlan } from '../components/VisitPlan'
import { REHEARSALS } from '../engine/drill'
import { pick } from '../engine/story'
import styles from './page.module.css'
import { contracts, plays } from './plays'
import { codeOfTests, gateRule, modelRules, plantedMistakes } from './realCode'
import { savedCopy } from './savedCopy'

// The completeness that the guard measured in the first story.
const measured = pick(plays['lose-pages']!.guarded, 'audited')[0].audit.completeness!.before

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
        <Journey contracts={contracts} plays={plays} />
        <GapImpact measured={measured} />
        <VisitPlan />
        <DrillLab
          rehearsals={REHEARSALS}
          code={codeOfTests(['every rehearsal passes with the guard', 'only "break nothing" passes without the guard'])}
        />
        <Engineering gateRule={gateRule()} modelRules={modelRules()} mistakes={plantedMistakes()} />

        <section className={styles.limits} aria-labelledby="limits">
          <h2 id="limits">What the guard cannot catch</h2>
          <Limits />
        </section>
        <SourceNote source={savedCopy.source} />
        <p className={styles.honest}>
          This is a small imitation, not the real PIOS. The contracts are real, the client is invented, and every
          failure is made on purpose on a saved copy.
        </p>
      </main>
    </div>
  )
}
