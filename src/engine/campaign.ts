// Breaks one thing at a time in every possible place, and counts what the guard finds. It must compare with the original, not with the guard's words.
import { changeFact, loseContracts, losePages, publishLater, repeatContract } from './breaker'
import { sentencesOf } from './format'
import { checkDocument, checkReading } from './guard'
import { checkScreen } from './matchGuard'
import { openExamples, openList, readNew } from './reader'
import { pick } from './story'
import { CLIENTS, FACTS, type ClientId, type Contract, type Examples, type SavedCopy, type Source, type TraceStep } from './types'

/** One kind of fault: how many times it was made, how many the guard found exactly, and how many it solved. */
export type FaultCount = { id: string; breaks: string; injected: number; found: number; solved: number }
export type Campaign = { faults: FaultCount[]; healthy: { runs: number; falseAlarms: number } }

type Attempt = { found: boolean; solved: boolean }

/** Runs the whole campaign. Each attempt starts again from a healthy copy. */
export function runCampaign({ copy, examples }: { copy: SavedCopy; examples: Examples }): Campaign {
  const lists = CLIENTS.map((client) => listOf(copy, client))
  const texts = openExamples(examples)
  const documents = (['article', 'post'] as const).map((kind) => texts.open(kind)!)

  return {
    faults: [
      count('contract', 'Lose one contract', lists.flatMap((list) => list.published.map(({ id }) => list.lose([id])))),
      count('pages', 'Lose any group of pages', lists.flatMap((list) => list.pageGroups.map((pages) => list.losePages(pages)))),
      count('repeated', 'Send one contract twice', lists.flatMap((list) => list.published.map(({ id }) => list.repeat(id)))),
      count(
        'fact',
        'Change one fact on the screen',
        lists.flatMap((list) => list.published.flatMap(({ id }) => FACTS.map((fact) => list.change(id, fact)))),
      ),
      count(
        'sentence',
        'Remove one sentence of a text',
        documents.flatMap((saved) =>
          sentencesOf(saved)
            .slice(1)
            .map((sentence) => {
              const now = { ...saved, text: saved.text.replace(sentence, '') }
              const [change] = pick(checkDocument({ source: { open: () => now }, saved }), 'changed')
              const found = change?.before.join() === sentence && change.after.length === 0
              // A text cannot be repaired. It is solved when both versions are shown.
              return { found, solved: found }
            }),
        ),
      ),
      count(
        'gone',
        'Delete a text',
        documents.map((saved) => {
          const found = pick(checkDocument({ source: { open: () => null }, saved }), 'gone').length === 1
          return { found, solved: found }
        }),
      ),
    ],
    healthy: countAlarms([
      ...lists.flatMap((list) => list.healthy()),
      ...documents.map((saved) => checkDocument({ source: texts, saved })),
    ]),
  }
}

// Everything that can be done to the list of one client.
function listOf(copy: SavedCopy, client: ClientId) {
  const original = openList(copy)
  const bookmark = copy.bookmark.updated
  const startedAt = copy.pages[0].newest
  const published = readNew(original, bookmark, client).flatMap(({ contracts }) => contracts)
  const pages = [...new Set(published.map(({ page }) => page))]
  const read = (source: Source) => readNew(source, bookmark, client).flatMap(({ contracts }) => contracts)
  const check = (saved: Contract[], source = original, until = startedAt) =>
    checkReading({ source, bookmark, startedAt: until, client, saved })

  function lost(broken: Source): Attempt {
    const saved = read(broken)
    const ids = published.filter(({ id }) => !saved.some((one) => one.id === id)).map(({ id }) => id)
    const trace = check(saved)
    const missing = pick(trace, 'compared')[0]?.missing ?? []
    const recovered = pick(trace, 'recovered').flatMap((step) => step.ids)
    const found = ids.length > 0 && same(ids, missing) && pick(trace, 'reported').length === 1
    return { found, solved: found && same(ids, recovered) && pick(trace, 'marked').at(-1)?.state === 'complete' }
  }

  return {
    published,
    pageGroups: groupsOf(pages),
    lose: (ids: string[]) => lost(loseContracts(original, ids)),
    losePages: (group: number[]) => lost(losePages(original, group)),

    repeat(id: string): Attempt {
      const trace = check(read(repeatContract(original, id)))
      const found = same([id], pick(trace, 'held').flatMap(({ ids }) => ids)) && pick(trace, 'reported').length === 1
      return { found, solved: found && pick(trace, 'marked').at(-1)?.state === 'being checked' }
    },

    change(id: string, fact: (typeof FACTS)[number]): Attempt {
      const trace = checkScreen({ source: original, shown: changeFact(published, id, fact) })
      const differences = pick(trace, 'differs').flatMap((step) => step.differences)
      const found = differences.length === 1 && differences[0].id === id && differences[0].fact === fact
      return { found, solved: found && same([id], pick(trace, 'corrected').flatMap(({ ids }) => ids)) }
    },

    // Nothing is broken here. In most of them, the source publishes more contracts between the reading and the check.
    healthy: (): TraceStep[][] => [
      check(published),
      checkScreen({ source: original, shown: published }),
      ...[...new Set(published.map(({ updated }) => updated))].map((moment) =>
        check(read(publishLater(original, moment)), original, moment),
      ),
    ],
  }
}

function count(id: string, breaks: string, attempts: Attempt[]): FaultCount {
  const only = (key: keyof Attempt) => attempts.filter((attempt) => attempt[key]).length
  return { id, breaks, injected: attempts.length, found: only('found'), solved: only('solved') }
}

const countAlarms = (runs: TraceStep[][]) => ({
  runs: runs.length,
  falseAlarms: runs.filter((trace) => pick(trace, 'reported').length > 0).length,
})

// Every group with at least one page: for 1, 2 and 3 there are seven.
const groupsOf = (pages: number[]) =>
  pages.reduce<number[][]>((groups, page) => [...groups, ...groups.map((group) => [...group, page]), [page]], [])

const same = (one: string[], other: string[]) => [...one].sort().join() === [...other].sort().join()
