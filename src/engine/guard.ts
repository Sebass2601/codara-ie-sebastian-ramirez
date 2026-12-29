// Compares what the source published with what was saved, recovers what it can and reports.
// It must not know how the reading was damaged, and it must never say "complete" without proof.
import { sentencesOf } from './format'
import { TOPIC, writeDocumentReport, writeReport } from './report'
import {
  MAX_PAGES,
  type ClientId,
  type Contract,
  type Document,
  type DocumentSource,
  type Source,
  type TopicState,
  type TraceStep,
} from './types'

type Check = { source: Source; bookmark: string; client: ClientId; saved: Contract[] }

/** Checks one reading and returns what happened, in order. */
export function checkReading({ source, bookmark, client, saved }: Check): TraceStep[] {
  const { published, reachedBookmark } = lookBack(source, bookmark, client)
  const savedIds = new Set(saved.map(({ id }) => id))
  const missingIds = () => [...published.keys()].filter((id) => !savedIds.has(id))
  const compare = (): TraceStep => ({
    kind: 'compared',
    published: published.size,
    saved: savedIds.size,
    missing: missingIds(),
  })
  const mark = (state: TopicState): TraceStep => ({ kind: 'marked', topic: TOPIC, state })

  const missing = missingIds()
  // The only silent ending: the whole list was seen, and all of it was saved.
  if (missing.length === 0 && reachedBookmark) return [compare(), mark('complete')]

  const steps = [compare(), mark('updating')]
  const missingByPage = countByPage(missing, published)

  for (const page of missingByPage.keys()) {
    const ids = (ask(() => source.readPage(page))?.contracts ?? []).map(({ id }) => id).filter((id) => missing.includes(id))
    if (ids.length === 0) continue
    ids.forEach((id) => savedIds.add(id))
    steps.push({ kind: 'recovered', page, ids })
  }

  // Count again: having tried to recover is not proof that everything arrived.
  const stillMissing = missingIds().length
  steps.push(compare(), mark(stillMissing === 0 && reachedBookmark ? 'complete' : 'incomplete'))

  // Report even if all was recovered, because the cause may still be there.
  const recovered = missing.length - stillMissing
  steps.push({ kind: 'reported', report: writeReport({ missingByPage, recovered, reachedBookmark }) })
  return steps
}

// Walks the list on its own. If it used the reader's code, one mistake there would fool both.
function lookBack(source: Source, bookmark: string, client: ClientId) {
  // Each id is kept once, with the page where it was seen.
  const published = new Map<string, number>()

  for (let number = 1; number <= MAX_PAGES; number++) {
    const page = ask(() => source.readPage(number))
    // The list ended too early, so there may be more that nobody can see.
    if (!page) break
    if (page.newest <= bookmark) return { published, reachedBookmark: true }

    for (const { id, sector, updated } of page.contracts) {
      if (sector === client && updated > bookmark) published.set(id, number)
    }
  }

  return { published, reachedBookmark: false }
}

// Undefined means that the source failed to answer. For a list, that proves as little as an early end.
function ask<Answer>(question: () => Answer): Answer | undefined {
  try {
    return question()
  } catch {
    return undefined
  }
}

function countByPage(ids: string[], pageOf: Map<string, number>) {
  const count = new Map<number, number>()
  for (const id of ids) {
    const page = pageOf.get(id)!
    count.set(page, (count.get(page) ?? 0) + 1)
  }
  return count
}

/** Asks for one saved text again, and says if the original changed or no longer exists. */
export function checkDocument({ source, saved }: { source: DocumentSource; saved: Document }): TraceStep[] {
  const { kind, topic } = saved
  const mark = (state: TopicState): TraceStep => ({ kind: 'marked', topic, state })
  const original = ask(() => source.open(kind))

  // Silence is not proof. Only a clear "it does not exist" means that a text is gone.
  if (original === undefined) {
    const report = writeDocumentReport({ kind, finding: 'no answer', sentences: 0 })
    return [mark('updating'), { kind: 'reported', report }]
  }
  if (original === null) {
    const report = writeDocumentReport({ kind, finding: 'gone', sentences: 0 })
    return [{ kind: 'gone' }, mark('no longer online'), { kind: 'reported', report }]
  }

  const old = sentencesOf(saved)
  const now = sentencesOf(original)
  // The only silent ending: the same sentences, in the same order.
  if (old.join(' ') === now.join(' ')) return [mark('complete')]

  const before = old.filter((sentence) => !now.includes(sentence))
  const after = now.filter((sentence) => !old.includes(sentence))
  const sentences = Math.max(before.length, after.length)
  const report = writeDocumentReport({ kind, finding: 'changed', sentences })
  return [{ kind: 'changed', before, after }, mark('the original changed'), { kind: 'reported', report }]
}
