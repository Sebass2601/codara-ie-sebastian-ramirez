'use client'
// The opening: four real cases, told with the same hundred squares. It must show only numbers that have a source.
import { useState } from 'react'
import styles from './Background.module.css'
import { QUESTIONS } from './questions'
import { Square } from './Square'

const SQUARES = 100
// The case with fewer squares starts in the fourth row, so that it stays in the middle.
const FIRST_MISSING = 30

// Mixes the squares in the same way every time, so that a failure does not look like a neat row.
const mixed = Array.from({ length: SQUARES }, (_, index) => index).sort((a, b) => ((a * 7919) % 211) - ((b * 7919) % 211))

type Props = { onDone: () => void; onSkip: () => void }

/** One case at a time. Nothing moves until a person asks for the next one. */
export function Background({ onDone, onSkip }: Props) {
  const [index, setIndex] = useState(0)
  const last = QUESTIONS.length
  const asked = index === 0 ? null : QUESTIONS[index - 1]

  return (
    <div className={styles.background}>
      <div className={styles.words} aria-live="polite">
        {/* The key starts the entrance again for each case. */}
        <div key={index}>
          {asked ? (
            <>
              <p data-enter="1" className={styles.ask}>{asked.ask}</p>
              <h1 tabIndex={-1} data-enter="2">{asked.field.headline}</h1>
              <p data-enter="3">{asked.field.text}</p>
              <p data-enter="4" className={styles.source}>
                Source:{' '}
                <a href={asked.field.url} target="_blank" rel="noreferrer">
                  {asked.field.source}
                </a>
              </p>
            </>
          ) : (
            <>
              <h1 tabIndex={-1} data-enter="1">What if our data report is wrong, and nobody knows?</h1>
              <p data-enter="2">It has already happened to others. Here are four real cases.</p>
            </>
          )}
        </div>
      </div>

      <div className={styles.picture}>
        <div className={styles.field}>
          {mixed.map((order, position) => {
            // The missing cases stay together, because a cut takes the end of a file.
            const rank = asked?.shape === 'missing' ? (position + SQUARES - FIRST_MISSING) % SQUARES : order
            const away = asked !== null && asked.field.squares < SQUARES && rank >= asked.field.squares
            const affected = asked !== null && !away && rank < asked.field.affected
            return <Square key={position} flies order={rank} shape={away ? 'away' : affected ? asked.shape : 'fine'} />
          })}
        </div>
        <p data-enter="3" key={index}>
          {asked ? asked.field.legend : 'Everything looks fine.'}
        </p>
      </div>

      <div className={styles.controls}>
        <button type="button" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          Back
        </button>
        <button type="button" className={styles.main} onClick={() => (index === last ? onDone() : setIndex(index + 1))}>
          Next
        </button>
        <ol>
          {['Opening', ...QUESTIONS.map(({ ask }) => ask)].map((name, step) => (
            <li key={name}>
              <button
                type="button"
                aria-label={name}
                aria-current={step === index ? 'step' : undefined}
                data-seen={step < index || undefined}
                onClick={() => setIndex(step)}
              />
            </li>
          ))}
        </ol>
        <button type="button" className={styles.skip} onClick={onSkip}>
          Skip to the story
        </button>
      </div>
    </div>
  )
}
