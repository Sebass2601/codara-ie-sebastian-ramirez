// Compares what the source published with what was saved, recovers what it can and reports.
// It must not know how the reading was damaged, and it must never say "complete" without proof.
import { auditOf } from './audit'
import { fingerprint } from './fingerprint'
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

type Check = {
  source: Source
  bookmark: string
  /** The newest update when the reading began. Anything newer belongs to the next reading. */
  startedAt: string
  client: ClientId
  saved: Contract[]
}

/** Checks one reading and returns what happened, in order. */
export function checkReading({ source, bookmark, startedAt, client, saved }: Check): TraceStep[] {
  const { published, reachedBookmark } = lookBack(source, bookmark, startedAt, client)
  const savedIds = new Set(saved.map(({ id }) => id))
  const missingIds = () => [...published.keys()].filter((id) => !savedIds.has(id))
  const compare = (): TraceStep => ({
    kind: 'compared',
    published: published.size,
    saved: published.size - missingIds().length,
    missing: missingIds(),
  })
  const mark = (state: TopicState): TraceStep => ({ kind: 'marked', topic: TOPIC, state })

  const missing = missingIds()
  const repeated = repeatedIds(saved)
  // Only a person can say if a repeated contract is a mistake, so it waits instead of raising the count.
  const held: TraceStep[] = repeated.length > 0 ? [{ kind: 'held', ids: repeated }] : []
  const missingByPage = countByPage(missing, published)
  // Every reading leaves an audit. Only a problem leaves a report too.
  const audit = (recovered: number) =>
    auditOf({
      window: { after: bookmark, upTo: startedAt },
      published: published.size,
      arrived: published.size - missing.length,
      recovered,
      repeated: repeated.length,
      reachedBookmark,
    })
  const audited = (recovered: number): TraceStep => ({ kind: 'audited', audit: audit(recovered) })
  const report = (recovered: number): TraceStep => {
    const findings = { missingByPage, recovered, reachedBookmark, repeated: repeated.length, nothingArrived: saved.length === 0 }
    return { kind: 'reported', report: { ...writeReport(findings), audit: audit(recovered) } }
  }

  if (missing.length === 0 && reachedBookmark) {
    // The only silent ending: the whole list was seen, and each contract was saved once.
    if (repeated.length === 0) return [compare(), mark('complete'), audited(0)]
    return [compare(), ...held, mark('being checked'), audited(0), report(0)]
  }

  const steps = [compare(), ...held, mark('updating')]

  for (const page of missingByPage.keys()) {
    const ids = (ask(() => source.readPage(page))?.contracts ?? []).map(({ id }) => id).filter((id) => missing.includes(id))
    if (ids.length === 0) continue
    ids.forEach((id) => savedIds.add(id))
    steps.push({ kind: 'recovered', page, ids })
  }

  // Count again: having tried to recover is not proof that everything arrived.
  const stillMissing = missingIds().length
  const allArrived = stillMissing === 0 && reachedBookmark
  steps.push(compare(), mark(!allArrived ? 'incomplete' : repeated.length > 0 ? 'being checked' : 'complete'))

  // Report even if all was recovered, because the cause may still be there.
  const recovered = missing.length - stillMissing
  steps.push(audited(recovered), report(recovered))
  return steps
}

// Walks the list on its own. If it used the reader's code, one mistake there would fool both.
function lookBack(source: Source, bookmark: string, startedAt: string, client: ClientId) {
  // Each id is kept once, with the page where it was seen.
  const published = new Map<string, number>()

  for (let number = 1; number <= MAX_PAGES; number++) {
    const page = ask(() => source.readPage(number))
    // The list ended too early, so there may be more that nobody can see.
    if (!page) break
    if (page.newest <= bookmark) return { published, reachedBookmark: true }

    for (const { id, sector, updated } of page.contracts) {
      // The list keeps growing while it is read. Without this end, every new contract would look like a lost one.
      if (sector === client && updated > bookmark && updated <= startedAt) published.set(id, number)
    }
  }

  return { published, reachedBookmark: false }
}

/** Asks the source. Undefined means that it failed to answer, which proves as little as an early end. */
export function ask<Answer>(question: () => Answer): Answer | undefined {
  try {
    return question()
  } catch {
    return undefined
  }
}

function repeatedIds(contracts: Contract[]) {
  const ids = contracts.map(({ id }) => id)
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))]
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

  const compared: TraceStep = { kind: 'fingerprinted', saved: fingerprint(saved), original: fingerprint(original) }
  // Equal fingerprints mean equal texts, so there is no sentence to read.
  if (compared.saved === compared.original) return [compared, mark('complete')]

  const old = sentencesOf(saved)
  const now = sentencesOf(original)
  // Only the spaces are different, and that is not a change for a reader.
  if (old.join(' ') === now.join(' ')) return [compared, mark('complete')]

  const before = old.filter((sentence) => !now.includes(sentence))
  const after = now.filter((sentence) => !old.includes(sentence))
  const sentences = Math.max(before.length, after.length)
  const report = writeDocumentReport({ kind, finding: 'changed', sentences })
  return [compared, { kind: 'changed', before, after }, mark('the original changed'), { kind: 'reported', report }]
}
