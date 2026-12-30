// Shows in which part of PIOS a step happens, and if the gate of the guard is open. It must take both from the scene.
import type { Stage } from '../engine/howItWorks'
import type { Moment } from '../engine/story'
import styles from './Route.module.css'

const GATE = { off: 'No gate', waiting: 'Gate waiting', alert: 'Gate closed', solved: 'Gate open' }

/** The way from the source to the client, with the current part marked. */
export function Route({ scene }: { scene: Pick<Moment, 'how' | 'guardState'> }) {
  const parts: { stage: Stage; name: string }[] = [
    { stage: 'source', name: 'Source' },
    { stage: 'reader', name: 'Reader' },
    { stage: 'gate', name: GATE[scene.guardState] },
    { stage: 'client', name: 'Client' },
  ]
  return (
    <ol className={styles.route} aria-label="Where this step happens">
      {parts.map(({ stage, name }) => (
        <li
          key={stage}
          data-gate={stage === 'gate' ? scene.guardState : undefined}
          aria-current={stage === scene.how.stage ? 'step' : undefined}
        >
          {name}
        </li>
      ))}
    </ol>
  )
}
