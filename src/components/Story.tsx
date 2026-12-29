'use client'
// Plays the stories: which question, which scene, and whether the guard is on. It must not decide any result.
import { useEffect, useMemo, useRef, useState } from 'react'
import { tellDocumentStory } from '../engine/documentStory'
import { tellStory } from '../engine/story'
import { CLIENTS, type ClientId, type Contract, type Fault, type TraceStep } from '../engine/types'
import { CLIENT } from './clients'
import { ContractsStage } from './ContractsStage'
import { DocumentBoard } from './DocumentBoard'
import { Outcome } from './Outcome'
import styles from './Story.module.css'

// Long enough to read a scene and most of its note. Anyone can pause.
const SCENE_MS = 9000

type Question = Extract<Fault, 'lose-pages' | 'changed-article' | 'deleted-post'>

const QUESTIONS: { fault: Question; ask: string }[] = [
  { fault: 'lose-pages', ask: 'Is anything missing?' },
  { fault: 'changed-article', ask: 'Has it changed?' },
  { fault: 'deleted-post', ask: 'Does it still exist?' },
]

type Props = {
  contracts: Record<ClientId, Contract[]>
  /** The first run of each story, with the guard on. The contracts have one for each client. */
  firstTraces: Record<ClientId | Exclude<Question, 'lose-pages'>, TraceStep[]>
}

/** The three questions that the guard asks, each with its story and its buttons. */
export function Story({ contracts, firstTraces }: Props) {
  const [client, setClient] = useState<ClientId>('construction')
  const [question, setQuestion] = useState<Question>('lose-pages')
  const [trace, setTrace] = useState(firstTraces.construction)
  const [guardOn, setGuardOn] = useState(true)
  // Where the person has just put the switch. It moves at once, and the story waits for the engine.
  const [asked, setAsked] = useState<boolean | null>(null)
  const switchOn = asked ?? guardOn
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  // The last thing that the person asked for. An older answer that arrives late is ignored.
  const wanted = useRef({ question, guardOn: true })

  const contractScenes = useMemo(
    () => (question === 'lose-pages' ? tellStory(trace, contracts[client], client) : null),
    [question, trace, contracts, client],
  )
  const documentScenes = useMemo(
    () => (question === 'lose-pages' ? null : tellDocumentStory(trace)),
    [question, trace],
  )
  const scenes = contractScenes ?? documentScenes!
  const last = scenes.length - 1
  // The story is shorter without the guard, so the position may be beyond its end.
  const current = Math.min(index, last)
  const scene = scenes[current]

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      setIndex(current + 1)
      if (current + 1 >= last) setPlaying(false)
    }, SCENE_MS)
    return () => clearTimeout(timer)
  }, [playing, current, last])

  function goTo(next: number) {
    setPlaying(false)
    setIndex(next)
  }

  function play() {
    if (playing) return setPlaying(false)
    // The first step comes at once, so that the button always answers.
    const next = current === last ? 0 : current + 1
    setIndex(next)
    setPlaying(next < last)
  }

  // The article and the post belong to client A, so only the contracts can change of client.
  function choose(next: Question, nextClient: ClientId = 'construction') {
    wanted.current = { question: next, guardOn: true }
    goTo(0)
    setFailed(false)
    setQuestion(next)
    setClient(nextClient)
    setGuardOn(true)
    setAsked(null)
    setTrace(firstTraces[next === 'lose-pages' ? nextClient : next])
  }

  async function switchGuard() {
    const request = { question, guardOn: !wanted.current.guardOn }
    wanted.current = request
    setAsked(request.guardOn)
    goTo(current)
    try {
      const response = await fetch('/api/run', {
        method: 'POST',
        body: JSON.stringify({ client, fault: question, guardOn: request.guardOn }),
      })
      if (!response.ok) throw new Error('The engine did not answer')
      const answer: TraceStep[] = await response.json()
      if (wanted.current !== request) return
      setTrace(answer)
      setGuardOn(request.guardOn)
      setAsked(null)
      setFailed(false)
    } catch {
      if (wanted.current !== request) return
      // The screen still shows the last real result, so the switch goes back to it.
      wanted.current = { question, guardOn }
      setAsked(null)
      setFailed(true)
    }
  }

  return (
    <section className={styles.story} aria-label="Follow a reading">
      <div className={styles.situations}>
        <h2 id="situations">Situations that can happen</h2>
        <div className={styles.questions} role="group" aria-labelledby="situations">
          {QUESTIONS.map(({ fault, ask }) => (
            <button type="button" key={fault} aria-pressed={fault === question} onClick={() => choose(fault)}>
              {ask}
            </button>
          ))}
        </div>
        {contractScenes && (
          <div className={`${styles.questions} ${styles.clients}`} role="group" aria-label="Client">
            {CLIENTS.map((one) => (
              <button type="button" key={one} aria-pressed={one === client} onClick={() => choose(question, one)}>
                {CLIENT[one].name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.top}>
        <div className={styles.words} aria-live="polite">
          <h1>{scene.headline}</h1>
          <p>{scene.text}</p>
        </div>
        <aside className={styles.how}>
          <h2>{scene.how.title}</h2>
          <p>{scene.how.text}</p>
        </aside>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.main} onClick={play}>
          {playing ? 'Pause' : current === last ? 'Replay' : 'Play'}
        </button>
        <button type="button" className={styles.button} onClick={() => goTo(current - 1)} disabled={current === 0}>
          Back
        </button>
        <button type="button" className={styles.button} onClick={() => goTo(current + 1)} disabled={current === last}>
          Next
        </button>
        <ol className={styles.steps}>
          {scenes.map((_, step) => (
            <li key={step}>
              <button
                type="button"
                aria-label={`Step ${step + 1} of ${scenes.length}`}
                aria-current={step === current ? 'step' : undefined}
                onClick={() => goTo(step)}
              />
            </li>
          ))}
        </ol>
        <button type="button" role="switch" aria-checked={switchOn} className={styles.switch} onClick={switchGuard}>
          <i aria-hidden="true" />
          {switchOn ? 'Guard on' : 'Guard off'}
        </button>
      </div>
      {failed && (
        <p className={styles.failed} role="alert">
          The demo could not run again, so the guard did not change. Check your connection and press it once more.
        </p>
      )}

      {contractScenes ? (
        <ContractsStage key={client} client={client} contracts={contracts[client]} scene={contractScenes[current]} />
      ) : (
        <DocumentBoard key={question} client={client} scene={documentScenes![current]} />
      )}
      <Outcome scene={scene} />
    </section>
  )
}
