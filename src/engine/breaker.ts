// Damages what the reader receives, only for the demo and the drill. It must never change the original.
import type { Fault, Source } from './types'

/** Wraps a source, so that whoever reads it gets the chosen fault. */
export function breakSource(source: Source, fault: Fault): Source {
  if (fault === 'none') return source

  // Losing pages looks like a short list: page 1 arrives, and then "there is no more".
  return { readPage: (number) => (number === 1 ? source.readPage(1) : null) }
}
