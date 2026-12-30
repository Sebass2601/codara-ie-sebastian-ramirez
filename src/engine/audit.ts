// Writes the audit record of one reading: its window, its completeness and its gate. It must never give a figure that nobody can prove.
import type { Audit } from './types'

type Facts = Pick<Audit, 'window' | 'arrived' | 'recovered' | 'repeated'> & { published: number; reachedBookmark: boolean }

/** The record that a real PIOS would keep for every reading, also when nothing is wrong. */
export function auditOf({ window, published, arrived, recovered, repeated, reachedBookmark }: Facts): Audit {
  // If the list was not read to the end of the window, nobody knows how many there are. A percentage would be invented.
  const completeness = reachedBookmark
    ? { before: share(arrived, published), after: share(arrived + recovered, published) }
    : null

  // The gate opens only with proof. A repeated contract waits for a person, so the batch waits too.
  const gate = completeness?.after === 1 && repeated === 0 ? 'open' : 'closed'
  return { window, published: reachedBookmark ? published : null, arrived, recovered, repeated, completeness, gate }
}

// An empty window that was read to the end has nothing missing.
const share = (part: number, total: number) => (total === 0 ? 1 : part / total)
