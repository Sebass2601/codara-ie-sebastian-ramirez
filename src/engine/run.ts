// Joins the parts for one reading and returns the trace. It must not decide what is missing: that is the guard's work.
import { breakSource } from './breaker'
import { checkReading } from './guard'
import { openList, readNew } from './reader'
import type { ClientId, Contract, Fault, SavedCopy, TraceStep } from './types'

type Options = { copy: SavedCopy; client: ClientId; fault: Fault; guardOn: boolean }

const idsOf = (contracts: Contract[]) => contracts.map(({ id }) => id)

/** Reads the list once, with the chosen fault, and returns everything that happened. */
export function run({ copy, client, fault, guardOn }: Options): TraceStep[] {
  const original = openList(copy)
  const bookmark = copy.bookmark.updated
  const published = readNew(original, bookmark, client).flatMap(({ contracts }) => contracts)

  // Only the reader gets the damaged list.
  const reading = readNew(breakSource(original, fault), bookmark, client)

  const trace: TraceStep[] = [
    { kind: 'published', ids: idsOf(published) },
    ...reading.map(({ page, contracts }): TraceStep => ({ kind: 'read', page, ids: idsOf(contracts) })),
    { kind: 'stopped', page: reading.at(-1)?.page ?? 0 },
  ]
  if (!guardOn) return trace

  // The guard asks the original again. It is not told which fault was chosen.
  const saved = reading.flatMap(({ contracts }) => contracts)
  return [...trace, ...checkReading({ source: original, bookmark, client, saved })]
}
