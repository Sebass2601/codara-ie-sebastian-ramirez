'use client'
// Plays the story: which scene is on the screen, and whether the guard is on. It must not decide any result.
import { useEffect, useMemo, useRef, useState } from 'react'
import { tellStory } from '../engine/story'
import type { ClientId, Contract, TraceStep } from '../engine/types'
import { Board } from './Board'
import { ContractDetail } from './ContractDetail'
import { Outcome } from './Outcome'
import styles from './Story.module.css'

// Long enough to read the longest scene.
const SCENE_MS = 6000

type Props = { client: ClientId; contracts: Contract[]; firstTrace: TraceStep[] }

/** The whole story of one reading, with its buttons. */
export function Story({ client, contracts, firstTrace }: Props) {
  const [trace, setTrace] = useState(firstTrace)
  const [guardOn, setGuardOn] = useState(true)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [picked, setPicked] = useState<Contract | null>(null)
  // The last position that the person asked for. It keeps quick presses in order.
  const wanted = useRef(true)

  const scenes = useMemo(() => tellStory(trace, contracts, client), [trace, contracts, client])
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

  async function switchGuard() {
    const next = !wanted.current
    wanted.current = next
    goTo(current)
    try {
      const response = await fetch('/api/run', {
        method: 'POST',
        body: JSON.stringify({ client, fault: 'lose-pages', guardOn: next }),
      })
      if (!response.ok) throw new Error('The engine did not answer')
      const answer: TraceStep[] = await response.json()
      // A newer press has replaced this one.
      if (wanted.current !== next) return
      setTrace(answer)
      setGuardOn(next)
      setFailed(false)
    } catch {
      // The screen still shows the last real result, so the switch goes back to it.
      wanted.current = guardOn
      setFailed(true)
    }
  }

  return (
    <section className={styles.story} aria-label="Follow a reading">
      <div className={styles.words} aria-live="polite">
        <h1>{scene.headline}</h1>
        <p>{scene.text}</p>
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
        <button type="button" role="switch" aria-checked={guardOn} className={styles.switch} onClick={switchGuard}>
          <i aria-hidden="true" />
          {guardOn ? 'Guard on' : 'Guard off'}
        </button>
      </div>
      {failed && (
        <p className={styles.failed} role="alert">
          The demo could not run again, so the guard did not change. Check your connection and press it once more.
        </p>
      )}

      <Board client={client} contracts={contracts} scene={scene} picked={picked} onPick={setPicked} />
      <ContractDetail contract={picked} />
      <Outcome scene={scene} />
    </section>
  )
}
