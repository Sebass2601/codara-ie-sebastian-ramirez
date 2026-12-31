'use client'
// Explains how the guard works, one question at a time, with the script of each step. It must say only what the engine really does.
import { CONCEPTS, type Concept } from '../engine/concepts'
import { HOW_OFTEN } from '../engine/howItWorks'
import { PATTERN_FROM } from '../engine/types'
import { ConceptLink } from './ConceptLink'
import { FileLink } from './FileLink'
import { QUESTIONS, type Question } from './questions'
import { Square } from './Square'
import styles from './Tool.module.css'

type Step = { concept: Concept; text: string; files: string[] }

const GUARD = 'src/engine/guard.ts'
const MATCH = 'src/engine/matchGuard.ts'
const REPORT = 'src/engine/report.ts'

const HOW: Record<Question, { finds: Step; solves: Step }> = {
  'lose-pages': {
    finds: {
      concept: CONCEPTS.reconciliation,
      text: 'It reads the list again, page by page, back to the last update saved. Then it compares the id of every contract.',
      files: [GUARD],
    },
    solves: { concept: CONCEPTS.backfill, text: 'It asks only for the pages with missing ids, adds those contracts and counts again.', files: [GUARD] },
  },
  'swapped-dates': {
    finds: {
      concept: CONCEPTS.dataContract,
      text: 'It compares four fields of each contract with the source: title, public body, amount and deadline.',
      files: [MATCH],
    },
    solves: {
      concept: CONCEPTS.grouping,
      text: `It puts back what the source says. From ${PATTERN_FROM} equal mistakes, it reports a pattern to the team.`,
      files: [MATCH, REPORT],
    },
  },
  'changed-article': {
    finds: {
      concept: CONCEPTS.hash,
      text: 'It opens the original again and compares two fingerprints. If they differ, it looks for the sentences that changed.',
      files: [GUARD],
    },
    solves: { concept: CONCEPTS.versions, text: 'It marks the old and the new sentence, and writes a warning for the client.', files: [GUARD, REPORT] },
  },
  'deleted-post': {
    finds: {
      concept: CONCEPTS.gone,
      text: 'It opens the original again. Only a clear “it does not exist” counts. An error or silence proves nothing.',
      files: [GUARD],
    },
    solves: { concept: CONCEPTS.tombstone, text: 'It keeps the saved copy, and tells the client that it is no longer online.', files: [GUARD, REPORT] },
  },
}

type Props = { onBack: () => void; onDone: () => void; onWeek: () => void }

/** The second page of the tool: a real program, and the script of each step. */
export function ToolDetail({ onBack, onDone, onWeek }: Props) {
  return (
    <div className={styles.tool}>
      <h1 className={styles.wide} tabIndex={-1} data-enter="1">
        Behind the screen, a real program does the work.
      </h1>
      <p className={`${styles.lead} ${styles.wide}`} data-enter="2">
        It is written in <b>TypeScript</b> and runs on <b>Node.js</b>. It uses no AI: it follows fixed rules, so the same data
        always gives the same answer. The page only draws what the program finds.{' '}
        <button type="button" className={styles.link} onClick={onWeek}>
          Run it yourself, in the week at Codara
        </button>
      </p>

      <table className={styles.how} data-enter="3">
        <thead>
          <tr>
            <th scope="col">Question</th>
            <th scope="col">How it finds the problem</th>
            <th scope="col">How it solves it</th>
          </tr>
        </thead>
        <tbody>
          {QUESTIONS.map(({ fault, ask, shape }) => (
            <tr data-question={fault} key={fault}>
              <th scope="row">
                <Square shape={shape} flies />
                {ask}
              </th>
              <StepCell label="How it finds the problem" step={HOW[fault].finds} />
              <StepCell label="How it solves it" step={HOW[fault].solves} />
            </tr>
          ))}
        </tbody>
      </table>

      <p className={styles.sure} data-enter="4">
        <b>How often does it look for changes?</b> {HOW_OFTEN}
        <br />
        <b>And if it cannot be sure?</b> The gate stays closed (<ConceptLink concept={CONCEPTS.gate} />). It never says “complete” without proof. The client reads “updating” or “incomplete”, and
        the team always gets a report.
      </p>

      <div className={styles.controls}>
        <button type="button" onClick={onBack}>
          Back
        </button>
        <button type="button" className={styles.main} onClick={onDone}>
          Next
        </button>
        <p>Each link opens the real code. The story reads saved copies. Only the week at Codara reads a live source.</p>
      </div>
    </div>
  )
}

function StepCell({ label, step }: { label: string; step: Step }) {
  return (
    <td data-label={label}>
      <span className={styles.concept}>
        <ConceptLink concept={step.concept} />
      </span>
      {step.text}
      <span className={styles.files}>
        {step.files.map((file) => (
          <FileLink key={file} file={file} />
        ))}
      </span>
    </td>
  )
}
