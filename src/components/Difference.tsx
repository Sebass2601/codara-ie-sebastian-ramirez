// Shows the two endings of the same story, side by side. It must take every word about a result from the scenes.
import type { ReactNode } from 'react'
import type { Moment } from '../engine/story'
import styles from './Difference.module.css'
import { ReportFacts } from './ReportFacts'

type Props = { before: Moment; after: Moment; children?: ReactNode }

/** The end without the guard and the end with it, and what to look at next. */
export function Difference({ before, after, children }: Props) {
  return (
    <div className={styles.difference}>
      <div className={styles.ends}>
        <End name="Without the guard" scene={before} />
        <End name="With the guard" scene={after} guarded />
      </div>
      <div className={styles.next}>{children}</div>
    </div>
  )
}

function End({ name, scene, guarded = false }: { name: string; scene: Moment; guarded?: boolean }) {
  return (
    <section className={styles.end} data-guarded={guarded || undefined}>
      <h2>{name}</h2>
      <p className={styles.result}>{scene.result}</p>
      <div className={styles.client}>
        <h3>What the client sees</h3>
        <p>
          <b>{scene.client?.title}</b>
        </p>
        <p>{scene.client?.text}</p>
      </div>
      <div className={styles.team}>
        <h3>What the Codara team receives</h3>
        {scene.report ? <ReportFacts report={scene.report} /> : <p>Nothing. Nobody knows that something went wrong.</p>}
      </div>
    </section>
  )
}
