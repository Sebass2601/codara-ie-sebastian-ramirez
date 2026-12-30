// Explains how the drill checks the information, with the real files behind each step. It must not show code that is not in the project.
import type { ReactNode } from 'react'
import styles from './DrillStack.module.css'
import { FileLink } from './FileLink'

const STEPS = [
  { stop: 'copy', title: 'Take a saved copy', text: 'Real contracts, saved with their date. A live source is never touched.', file: 'data/contracts.json' },
  { stop: 'break', title: 'Break it', text: 'One failure is made on purpose, such as hiding two pages.', file: 'src/engine/breaker.ts' },
  { stop: 'guard', title: 'Let the guard work', text: 'It does its normal job. Nobody tells it that something was broken.', file: 'src/engine/guard.ts' },
  { stop: 'compare', title: 'Compare the answer', text: 'The drill knows the original, so it checks what the guard found, one by one.', file: 'src/engine/drill.ts' },
]

const RUNS: { when: string; text: string; file: string; command?: string }[] = [
  { when: 'On this page', text: 'The buttons above run the same code on the server.', file: 'src/app/api/drill/route.ts' },
  { when: 'After each update', text: 'This command ends with an error if one drill fails.', command: 'npm run drill', file: 'scripts/drill.mjs' },
  { when: 'After a change of the design', text: 'This one checks the model with TLC, inside Docker.', command: 'npm run verify:model', file: 'verification/check.sh' },
  { when: 'In Codara Studio', text: 'This file is prepared to ask for the drill and the tests when the engine changes.', file: '.codara/verify.json' },
]

/** The four steps of every drill, in order, and the squares that travel through them. */
export function DrillSteps({ children }: { children?: ReactNode }) {
  return (
    <div className={styles.way}>
      {children}
      <ol className={styles.steps}>
        {STEPS.map(({ stop, title, text, file }) => (
          <li key={file}>
            <i data-stop={stop} aria-hidden="true" />
            <b>{title}</b>
            <span>{text}</span>
            <FileLink file={file} />
          </li>
        ))}
      </ol>
    </div>
  )
}

/** The drill as real tests, and the moments when it runs. */
export function DrillCode({ code }: { code: string }) {
  return (
    <div className={styles.code}>
      <div>
        <h3>The same drill, as real tests</h3>
        <p>
          The project checks itself with Vitest, a tool that runs small tests. The first one says that all the drills must
          pass. The second one proves that a drill can fail: without the guard, only &quot;Break nothing&quot; passes.
        </p>
        <pre tabIndex={0} aria-label="Two tests of the drill">
          <code>{code}</code>
        </pre>
        <FileLink file="src/engine/drill.test.ts" />
      </div>
      <div>
        <h3>When it runs</h3>
        <dl>
          {RUNS.map(({ when, text, file, command }) => (
            <div key={when}>
              <dt>{when}</dt>
              <dd>
                {command && <code>{command}</code>} {text} <FileLink file={file} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
