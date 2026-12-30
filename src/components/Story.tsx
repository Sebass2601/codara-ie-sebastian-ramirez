'use client'
// Shows the stories of the client, one scene at a time: first without the guard, then with it. It must not decide any result.
import { useMemo, useState, type ReactNode } from 'react'
import { CONCEPTS } from '../engine/concepts'
import { tellDocumentStory } from '../engine/documentStory'
import type { Note } from '../engine/howItWorks'
import { tellMatchStory } from '../engine/matchStory'
import { inTwoActs, tellStory, type Moment } from '../engine/story'
import type { Contract } from '../engine/types'
import { CLIENT } from './client'
import { ConceptLink } from './ConceptLink'
import { ContractsStage } from './ContractsStage'
import { Difference } from './Difference'
import { DocumentBoard } from './DocumentBoard'
import { FileLink } from './FileLink'
import { GlideLink } from './GlideLink'
import { MatchBoard } from './MatchBoard'
import { Outcome } from './Outcome'
import { QUESTIONS, type Play, type Plays, type Question } from './questions'
import { Route } from './Route'
import { Square } from './Square'
import styles from './Story.module.css'

type Told = { scenes: Moment[]; guardFrom: number; board: (index: number) => ReactNode }

/** Turns the two runs of one question into scenes, and knows how to draw each one. */
export function tell(question: Question, { without, guarded }: Play, contracts: Contract[]): Told {
  if (question === 'lose-pages') {
    const story = inTwoActs(tellStory(without, contracts, CLIENT.id), tellStory(guarded, contracts, CLIENT.id))
    return { ...story, board: (index) => <ContractsStage contracts={contracts} scene={story.scenes[index]} /> }
  }
  if (question === 'swapped-dates') {
    const story = inTwoActs(tellMatchStory(without, contracts), tellMatchStory(guarded, contracts))
    return { ...story, board: (index) => <MatchBoard scene={story.scenes[index]} /> }
  }
  const story = inTwoActs(tellDocumentStory(without), tellDocumentStory(guarded))
  return { ...story, board: (index) => <DocumentBoard scene={story.scenes[index]} /> }
}

// The note of the last step, where the two results are together.
const BOTH_RUNS: Note = {
  title: 'What is real here',
  text: 'The program ran twice: without the guard, and with it. The failure was made on purpose, on a copy. The client is an invented example.',
  concept: CONCEPTS.faultInjection,
  stage: 'client',
  script: { file: 'src/engine/run.ts', does: 'Runs every step, and writes down what happened.' },
}

type Props = { contracts: Contract[]; plays: Plays }

/** The questions that the guard asks for this client, each with its story and its buttons. */
export function Story({ contracts, plays }: Props) {
  const asked = QUESTIONS.filter(({ fault }) => plays[fault])
  const [question, setQuestion] = useState<Question>('lose-pages')
  const [index, setIndex] = useState(0)

  const { scenes, guardFrom, board } = useMemo(
    () => tell(question, plays[question]!, contracts),
    [question, plays, contracts],
  )
  // After the last scene there is one more step: the two results, side by side.
  const last = scenes.length
  const comparing = index === last
  const scene = scenes[Math.min(index, last - 1)]
  const how = comparing ? BOTH_RUNS : scene.how
  const cliff = index === guardFrom - 1
  const { happened } = asked.find(({ fault }) => fault === question)!
  // A new key starts the entrance of a text again.
  const moment = `${question} ${index}`
  const next = asked[asked.findIndex(({ fault }) => fault === question) + 1]

  function choose(fault: Question) {
    setQuestion(fault)
    setIndex(0)
  }

  const step = (number: number) => (
    <li key={number}>
      <button
        type="button"
        aria-label={`Step ${number + 1} of ${last + 1}`}
        aria-current={number === index ? 'step' : undefined}
        data-seen={number < index || undefined}
        onClick={() => setIndex(number)}
      />
    </li>
  )
  const steps = Array.from({ length: last + 1 }, (_, number) => number)

  return (
    <section className={styles.story} aria-label="The story of the client">
      <p className={styles.intro} data-client data-enter="1">
        <b>{CLIENT.who} uses PIOS to {CLIENT.goal}.</b> Invented example, real contracts.
      </p>

      <div className={styles.situations}>
        <h2 id="situations">Situations that can happen</h2>
        <div className={styles.questions} role="group" aria-labelledby="situations">
          {asked.map(({ fault, ask, shape }) => (
            <button type="button" key={fault} aria-pressed={fault === question} onClick={() => choose(fault)}>
              <Square shape={shape} />
              {ask}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.top}>
        <div className={styles.words} aria-live="polite">
          <h1 tabIndex={-1} key={`title ${moment}`} data-enter="1">
            {comparing ? 'The same information, two different decisions.' : scene.headline}
          </h1>
          <p key={`text ${moment}`} data-enter="2">
            {comparing ? `What this client wants: ${CLIENT.goal}.` : scene.text}
          </p>
          <Route scene={{ how, guardState: scene.guardState }} />
        </div>
        <aside className={styles.how}>
          <div data-enter="3" key={moment}>
            <h2>{how.title}</h2>
            <p>{how.text}</p>
            <p className={styles.script}>
              <span>
                Concept: <ConceptLink concept={how.concept} />
              </span>
              <span>
                Code: <FileLink file={how.script.file} short />
              </span>
              <span>{how.script.does}</span>
            </p>
          </div>
        </aside>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.button} onClick={() => setIndex(index - 1)} disabled={index === 0}>
          Back
        </button>
        <button
          type="button"
          className={cliff ? `${styles.main} ${styles.turnOn}` : styles.main}
          onClick={() => setIndex(index + 1)}
          disabled={comparing}
        >
          {cliff ? 'Turn the guard on' : 'Next'}
        </button>
        <div className={styles.acts}>
          {[
            { name: 'Without the guard', from: 0, to: guardFrom },
            { name: 'With the guard', from: guardFrom, to: last + 1 },
          ].map(({ name, from, to }) => (
            <div key={name} className={styles.act} data-now={(index >= from && index < to) || undefined}>
              <button type="button" onClick={() => setIndex(from)}>
                {name}
              </button>
              <ol>{steps.slice(from, to).map(step)}</ol>
            </div>
          ))}
        </div>
      </div>

      {/* The board stays in place from scene to scene, so that its squares can travel. */}
      {comparing ? (
        <Difference before={scenes[guardFrom - 1]} after={scene}>
          {next && (
            <button type="button" className={styles.main} onClick={() => choose(next.fault)}>
              Next: {next.ask}
            </button>
          )}
          <GlideLink to="drill" className={next ? styles.button : styles.main}>
            See who checks the guard
          </GlideLink>
        </Difference>
      ) : (
        <div key={question} className={styles.stage} data-scan={index === guardFrom || undefined}>
          {board(index)}
        </div>
      )}

      <aside className={styles.happened}>
        <p key={question} data-enter="2">
          <b>This really happened.</b> {happened.text}{' '}
          <a href={happened.url} target="_blank" rel="noreferrer">
            {happened.source}
          </a>
        </p>
      </aside>

      {!comparing && <Outcome scene={scene} />}
    </section>
  )
}
