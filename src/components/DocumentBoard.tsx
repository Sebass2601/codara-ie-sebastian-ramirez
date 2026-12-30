'use client'
// Draws one saved text: the original, the guard and the copy in PIOS. It must only show what the scene says.
import { useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import type { DocumentScene } from '../engine/documentStory'
import { sentencesOf } from '../engine/format'
import type { ClientId, Document } from '../engine/types'
import { CLIENT } from './clients'
import styles from './DocumentBoard.module.css'

const TRAVEL_MS = 1100

type Props = { client: ClientId; scene: DocumentScene }

/** The panel with the original on one side and the saved copy on the other. */
export function DocumentBoard({ client, scene }: Props) {
  const { original, saved, before, after, change, guard, guardState } = scene
  // It has just changed, and the guard has not said it yet.
  const justChanged = change !== null && after.length === 0
  const status = !original ? 'No longer online' : justChanged ? 'Changed after PIOS saved it' : 'Online now'
  const online = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  useCopyTravel(online, copy, saved !== null)
  // The name of the text stays on the screen when the original is gone.
  const kind = (original ?? saved)!.kind

  return (
    <div className={styles.board}>
      <section className={styles.side} aria-label="The original">
        <h2>The original</h2>
        <p key={status} data-enter="1">
          {status}
        </p>
        <div ref={online}>
          {original ? (
            <Paper document={original} marked={after} mark="New" words={change?.newWords} replaced={justChanged ? change : null} />
          ) : (
            <div className={styles.gone}>This {kind} does not exist any more.</div>
          )}
        </div>
      </section>

      <div className={styles.guard} data-guard={guardState}>
        <b>Guard</b>
        <span data-enter="1" key={guard}>
          {guard}
        </span>
      </div>

      <section className={styles.side} aria-label={CLIENT[client].pios}>
        <h2>{CLIENT[client].pios}</h2>
        <p>{CLIENT[client].who} (invented example)</p>
        <div ref={copy}>
          {saved ? (
            <Paper document={saved} marked={before} mark="Old" words={change?.oldWords} />
          ) : (
            <div className={styles.empty}>Nothing saved yet.</div>
          )}
        </div>
      </section>
    </div>
  )
}

type PaperProps = {
  document: Document
  marked: string[]
  mark: 'Old' | 'New'
  /** The words to make larger inside a marked sentence. */
  words?: string
  /** What has just changed. The old words are crossed out, and the new ones appear next to them. */
  replaced?: DocumentScene['change']
}

function Paper({ document, marked, mark, words, replaced }: PaperProps) {
  const [heading, ...sentences] = sentencesOf(document)

  function show(sentence: string) {
    if (sentence === replaced?.newSentence) {
      return withWords(sentence, replaced.newWords, (
        <span className={styles.replaced}>
          <del>{replaced.oldWords}</del> <ins>{replaced.newWords}</ins>
        </span>
      ))
    }
    if (!marked.includes(sentence)) return sentence
    // The word says which text it is, so nobody has to rely on colour.
    return (
      <mark data-mark={mark}>
        <b>{mark}: </b>
        {words ? withWords(sentence, words, <strong>{words}</strong>) : sentence}
      </mark>
    )
  }

  return (
    <article className={styles.paper}>
      <div className={styles.tags}>
        <span>{document.kind === 'article' ? 'Article' : 'Post'}</span>
        <span>{document.label}</span>
      </div>
      <h3>{show(heading)}</h3>
      <p>
        {sentences.map((sentence, index) => (
          <span key={index}>{show(sentence)} </span>
        ))}
      </p>
    </article>
  )
}

// Puts something in the place of some words, and leaves the rest of the sentence as it is.
function withWords(sentence: string, words: string, instead: ReactNode) {
  const place = sentence.indexOf(words)
  if (place === -1) return sentence
  return (
    <>
      {sentence.slice(0, place)}
      {instead}
      {sentence.slice(place + words.length)}
    </>
  )
}

/** Moves the copy from the original to PIOS when it has just been saved. */
function useCopyTravel(from: RefObject<HTMLDivElement | null>, to: RefObject<HTMLDivElement | null>, isSaved: boolean) {
  const wasSaved = useRef(isSaved)

  useLayoutEffect(() => {
    const arrived = isSaved && !wasSaved.current
    wasSaved.current = isSaved
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!arrived || calm || !from.current || !to.current) return

    const start = from.current.getBoundingClientRect()
    const end = to.current.getBoundingClientRect()
    const animation = to.current.animate(
      [{ transform: `translate(${start.left - end.left}px, ${start.top - end.top}px)` }, { transform: 'none' }],
      { duration: TRAVEL_MS, easing: 'cubic-bezier(.45, .05, .3, 1)' },
    )
    return () => animation.cancel()
  }, [from, to, isSaved])
}
