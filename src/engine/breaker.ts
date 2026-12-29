// Damages what the reader receives, only for the demo and the drill. It must never change the original.
import type { DocumentSource, Fault, Source } from './types'

/** Wraps a list, so that whoever reads it gets the chosen fault. */
export function breakSource(source: Source, fault: Fault): Source {
  if (fault !== 'lose-pages') return source

  // Losing pages looks like a short list: page 1 arrives, and then "there is no more".
  return { readPage: (number) => (number === 1 ? source.readPage(1) : null) }
}

/** Imitates an original that changes, or disappears, after somebody saved it. */
export function breakDocument(source: DocumentSource, fault: Fault, newText: string): DocumentSource {
  return {
    open(kind) {
      const document = source.open(kind)
      if (fault === 'deleted-post' && kind === 'post') return null
      if (fault === 'changed-article' && kind === 'article' && document) return { ...document, text: newText }
      return document
    },
  }
}
