'use client'
// Draws one saved text: the original, the guard and the copy in PIOS. It must only show what the scene says.
import { useLayoutEffect, useRef, type RefObject } from 'react'
import type { DocumentScene } from '../engine/documentStory'
import { sentencesOf } from '../engine/format'
import type { ClientId, Document } from '../engine/types'
import { CLIENT } from './clients'
import styles from './DocumentBoard.module.css'

const TRAVEL_MS = 1100

type Props = { client: ClientId; scene: DocumentScene }

/** The panel with the original on one side and the saved copy on the other. */
export function DocumentBoard({ client, scene }: Props) {
  const { original, saved, before, after, guard, guardState } = scene
  const online = useRef<HTMLDivElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  useCopyTravel(online, copy, saved !== null)
  // The name of the text stays on the screen when the original is gone.
  const kind = (original ?? saved)!.kind

  return (
    <div className={styles.board}>
      <section className={styles.side} aria-label="The original">
        <h2>The original</h2>
        <p>{original ? 'Online now' : 'No longer online'}</p>
        <div ref={online}>
          {original ? (
            <Paper document={original} marked={after} mark="New" />
          ) : (
            <div className={styles.gone}>This {kind} does not exist any more.</div>
          )}
        </div>
      </section>

      <div className={styles.guard} data-guard={guardState}>
        <b>Guard</b>
        <span>{guard}</span>
      </div>

      <section className={styles.side} aria-label={CLIENT[client].pios}>
        <h2>{CLIENT[client].pios}</h2>
        <p>{CLIENT[client].who} (invented example)</p>
        <div ref={copy}>
          {saved ? (
            <Paper document={saved} marked={before} mark="Old" />
          ) : (
            <div className={styles.empty}>Nothing saved yet.</div>
          )}
        </div>
      </section>
    </div>
  )
}

type PaperProps = { document: Document; marked: string[]; mark: 'Old' | 'New' }

function Paper({ document, marked, mark }: PaperProps) {
  const [heading, ...sentences] = sentencesOf(document)
  // The word says which text it is, so nobody has to rely on colour.
  const show = (sentence: string) =>
    marked.includes(sentence) ? (
      <mark data-mark={mark}>
        <b>{mark}: </b>
        {sentence}
      </mark>
    ) : (
      sentence
    )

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
