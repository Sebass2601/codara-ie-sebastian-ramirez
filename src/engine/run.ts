// Joins the parts for one reading and returns the trace. It must not decide what is wrong: that is the guard's work.
import { breakDocument, breakSource } from './breaker'
import { checkDocument, checkReading } from './guard'
import { openExamples, openList, readNew } from './reader'
import type { ClientId, Contract, Document, Examples, Fault, SavedCopy, TraceStep } from './types'

type Options = { copy: SavedCopy; examples: Examples; client: ClientId; fault: Fault; guardOn: boolean }

const idsOf = (contracts: Contract[]) => contracts.map(({ id }) => id)

/** Runs one reading with the chosen fault, and returns everything that happened. */
export function run(options: Options): TraceStep[] {
  if (options.fault === 'changed-article') return runDocument('article', options)
  if (options.fault === 'deleted-post') return runDocument('post', options)
  return runList(options)
}

function runList({ copy, client, fault, guardOn }: Options): TraceStep[] {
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

function runDocument(kind: Document['kind'], { examples, fault, guardOn }: Options): TraceStep[] {
  const firstVisit = openExamples(examples)
  const saved = firstVisit.open(kind)
  if (!saved) throw new Error(`There is no ${kind} to save`)

  // Here the original itself changes after the first visit, so the guard sees the new one too.
  const later = breakDocument(firstVisit, fault, examples.article.after)
  const trace: TraceStep[] = [{ kind: 'visited', saved, original: later.open(kind) }]
  return guardOn ? [...trace, ...checkDocument({ source: later, saved })] : trace
}
