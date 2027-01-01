// Explains how the drill checks the information, with the real files behind each step. It must not show code that is not in the project.
import type { ReactNode } from 'react'
import styles from './DrillStack.module.css'
import { FileLink } from './FileLink'

const STEPS = [
  {
    stop: 'copy',
    title: 'Take the saved files',
    text: 'Every format that failed before, and a real week of the gazette. A live source is never touched.',
    files: ['src/engine/gazetteShapes.ts', 'data/week.json'],
  },
  {
    stop: 'read',
    title: 'Let the new reader read them',
    text: 'It does its normal job, with the same code that would go to the clients.',
    files: ['src/engine/gazetteReader.ts'],
  },
  {
    stop: 'compare',
    title: 'Compare every notice',
    text: 'The drill knows each small file, so it compares notice by notice. For the real week, the guard counts with its own code.',
    files: ['src/engine/drill.ts'],
  },
  {
    stop: 'decide',
    title: 'Decide if it can go out',
    text: 'If one notice is missing, the drill ends with an error, and the new version must not go out.',
    files: ['scripts/drill.mjs'],
  },
]

const RUNS: { when: string; text: string; file: string; command?: string }[] = [
  { when: 'On this page', text: 'The buttons above run the same code on the server.', file: 'src/app/api/drill/route.ts' },
  { when: 'Before a new version goes out', text: 'This command ends with an error if one test fails, of the reader or of the guard.', command: 'npm run drill', file: 'scripts/drill.mjs' },
  { when: 'After a change of the design', text: 'This one checks the model with TLC, inside Docker.', command: 'npm run verify:model', file: 'verification/check.sh' },
  { when: 'In Codara Studio', text: 'This file is prepared to ask for the drill and the tests when the engine changes.', file: '.codara/verify.json' },
]

/** The four steps that test the reader, in order, and the squares that travel through them. */
export function DrillSteps({ children }: { children?: ReactNode }) {
  return (
    <div className={styles.way}>
      {children}
      <ol className={styles.steps}>
        {STEPS.map(({ stop, title, text, files }) => (
          <li key={stop}>
            <i data-stop={stop} aria-hidden="true" />
            <b>{title}</b>
            <span>{text}</span>
            <div className={styles.files}>
              {files.map((file) => (
                <FileLink key={file} file={file} />
              ))}
            </div>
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
          The project checks itself with Vitest, a tool that runs small tests. The first one says that the corrected reader
          must pass. The second one proves that the drill can fail: it tests the first correction, which is not enough.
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
