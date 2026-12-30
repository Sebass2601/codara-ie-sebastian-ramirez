// Links the name of an engineering concept to its public source. It must not explain it: the source does.
import type { ReactNode } from 'react'
import type { Concept } from '../engine/concepts'

type Props = { concept: Concept; children?: ReactNode }

/** The name of a concept, which opens its source. */
export function ConceptLink({ concept: { name, source, url }, children = name }: Props) {
  return (
    <a href={url} target="_blank" rel="noreferrer" title={source}>
      {children}
    </a>
  )
}

/** A text from the engine, with a link on the concept if the text names it. */
export function TextWithConcept({ text, concept }: { text: string; concept: Concept }) {
  // In the middle of a sentence, the name has no capital letter.
  const start = text.toLowerCase().indexOf(concept.name.toLowerCase())
  if (start < 0) return text
  const end = start + concept.name.length
  return (
    <>
      {text.slice(0, start)}
      <ConceptLink concept={concept}>{text.slice(start, end)}</ConceptLink>
      {text.slice(end)}
    </>
  )
}
