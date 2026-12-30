// Links the name of an engineering concept to its public source. It must not explain it: that is in concepts.ts.
import type { Concept } from '../engine/concepts'

/** The name of a concept, which opens its source. */
export function ConceptLink({ concept: { name, source, url } }: { concept: Concept }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" title={source}>
      {name}
    </a>
  )
}
