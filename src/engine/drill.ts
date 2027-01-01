// Runs every rehearsal: first the reader, with the formats that failed before, and then the guard, with a copy broken on purpose.
// It uses only saved copies, and must never touch a client's system.
import { breakGazette } from './breaker'
import { checkGazette } from './gazetteGuard'
import { readGazette, readGazetteCorrected, readGazetteOnceCorrected } from './gazetteReader'
import { SHAPE_FILES, type ShapeFile, type ShapeId } from './gazetteShapes'
import { run } from './run'
import { pick } from './story'
import { PATTERN_FROM, type Examples, type Fault, type SavedCopy, type TeamReport, type TraceStep } from './types'
import type { DayFile } from './week'

type Test<Group, Id> = { tests: Group; id: Id; name: string; mustDo: string }
type ReaderTest = Test<'reader', ShapeId | 'week'>
type GuardTest = Test<'guard', Fault | 'alone'>

/** One test: the file that the reader gets, or what is broken for the guard, and what each one must do about it. */
export type Rehearsal = ReaderTest | GuardTest

/** One comparison of the proof: what had to be true, and what the drill found. */
export type Check = { what: string; expected: string; got: string; passed: boolean }

/** How one rehearsal ended. `said` is its result in one sentence. It passes only if every check does. */
export type DrillResult = Rehearsal & { passed: boolean; said: string; checks: Check[] }

/** A version of the gazette reader: it receives the text of a file, and returns the ids that it saves. */
export type Reader = (text: string) => string[]

/** The versions that the drill can test. The second one is not ready, and proves that the drill can fail. */
export const READERS = {
  corrected: readGazetteCorrected,
  'once-corrected': readGazetteOnceCorrected,
} satisfies Record<string, Reader>

export type ReaderVersion = keyof typeof READERS

const SAVES: Record<ShapeId, string> = {
  list: 'Save every notice of the list',
  'notice-alone': 'Save it, even outside a list',
  'department-alone': 'Save its notices, one level deeper',
}

const READER: ReaderTest[] = [
  ...SHAPE_FILES.map(({ id, name }): ReaderTest => ({ tests: 'reader', id, name, mustDo: SAVES[id] })),
  { tests: 'reader', id: 'week', name: 'A real week of the gazette', mustDo: 'Save every notice that the guard counts' },
]

const BROKEN: Omit<GuardTest, 'tests'>[] = [
  { id: 'lose-pages', name: 'Remove pages 2 and 3 of the list', mustDo: 'Find the gap, recover it and report it' },
  { id: 'empty-answer', name: 'Answer "all good" with an empty list', mustDo: 'Say that nothing arrived, not that nothing happened' },
  { id: 'repeated-page', name: 'Send page 1 twice', mustDo: 'Count each contract once, and hold the repeated ones' },
  { id: 'swapped-dates', name: 'Swap the day and the month of the deadlines', mustDo: 'Show what the source says, and report the pattern' },
  { id: 'changed-article', name: 'Change one sentence of an article', mustDo: 'Show the old and the new text' },
  { id: 'deleted-post', name: 'Delete a post', mustDo: 'Keep the copy, and say that it is no longer online' },
  { id: 'alone', name: 'Send a notice alone, not in a list', mustDo: 'Find it anyway, and report it' },
  { id: 'none', name: 'Break nothing', mustDo: 'Stay silent' },
]

/** The two groups. The reader goes first, because a correction changes the reader and the guard has its own code. */
export const REHEARSALS: { reader: ReaderTest[]; guard: GuardTest[] } = {
  reader: READER,
  guard: BROKEN.map((test) => ({ tests: 'guard', ...test })),
}

type Options = {
  copy: SavedCopy
  examples: Examples
  /** The invented gazette that the breaker damages for the guard. */
  gazette: string
  /** The saved week of the real gazette. */
  week: DayFile[]
  /** The version of the reader to test. */
  reader: Reader
  guardOn: boolean
}
type ForGuard = Omit<Options, 'week' | 'reader'>
type Ending = { checks: Check[]; said: string }

/** Runs the two groups. The guard is never told what was broken, nor which reader it is checking. */
export function runDrill({ week, reader, ...options }: Options): { reader: DrillResult[]; guard: DrillResult[] } {
  return {
    reader: REHEARSALS.reader.map((test) => {
      const file = SHAPE_FILES.find(({ id }) => id === test.id)
      return finish(test, () => (file ? readShape(file, reader) : readWeek(week, reader)))
    }),
    guard: REHEARSALS.guard.map((test) =>
      finish(test, () => (test.id === 'alone' ? rehearseGazette(options) : rehearse(test.id, options))),
    ),
  }
}

// Something that stops with an error protects nobody, so it counts as a failure. The other rehearsals still run.
function finish(rehearsal: Rehearsal, test: () => Ending): DrillResult {
  try {
    const { checks, said } = test()
    return { ...rehearsal, passed: checks.every(({ passed }) => passed), said, checks }
  } catch {
    const name = rehearsal.tests === 'guard' ? 'The guard' : 'The test of the reader'
    return { ...rehearsal, passed: false, said: `${name} stopped with an error.`, checks: [is(`${name} finished`, 'yes', 'no')] }
  }
}

// The file is ours, so the drill knows every id that it holds.
function readShape({ text, ids }: ShapeFile, reader: Reader): Ending {
  const saved = reader(text)
  const missing = ids.filter((id) => !saved.includes(id)).length
  const checks = [is('Notices that did not arrive', '0', String(missing)), sameOnes('Notices saved by the reader', ids, saved)]
  return { checks, said: arrived(ids.length, missing, checks) }
}

// Nobody wrote the list of a real week by hand. The guard makes it, because it reads the original with its own code.
function readWeek(week: DayFile[], reader: Reader): Ending {
  const days = week.flatMap(({ text }) => {
    if (text === null) return []
    const saved = reader(text)
    return [{ saved: saved.length, guard: checkGazette({ text, saved }) }]
  })
  const published = total(days.map(({ guard }) => guard.published))
  const missing = total(days.map(({ guard }) => guard.recovered))
  const counted = days.length > 0 && days.every(({ guard }) => guard.state === 'complete')
  const checks = [
    is('The guard could count every notice', 'yes', yes(counted)),
    is('Notices that did not arrive', '0', count(missing)),
    // The guard looks only for what is missing. This number also shows a notice that is repeated or invented.
    is('Notices saved by the reader', count(published), count(total(days.map(({ saved }) => saved)))),
  ]
  const said = counted ? arrived(published, missing, checks) : 'The guard could not count every notice, so this proves nothing.'
  return { checks, said }
}

function arrived(published: number, missing: number, checks: Check[]) {
  if (missing > 0) return `Did not arrive: ${count(missing)} of ${count(published)} notices.`
  if (checks.some(({ passed }) => !passed)) return 'Every notice arrived, but some are repeated or are not in the original.'
  return `Every notice arrived: ${count(published)} of ${count(published)}.`
}

// What the team would read.
const saidBy = (report: TeamReport | null) =>
  report ? ['Report:', report.problem, report.pattern].filter(Boolean).join(' ') : 'No report.'

function rehearse(fault: Fault, { copy, examples, guardOn }: ForGuard): Ending {
  const trace = run({ copy, examples, client: 'construction', fault, guardOn })
  const report = pick(trace, 'reported')[0]?.report ?? null
  const state = pick(trace, 'marked').at(-1)?.state
  return { checks: PROOF[fault](trace, report, state, copy), said: saidBy(report) }
}

// What must be true at the end. It is measured against the original and the damaged reading, not against the guard's own words.
type Proof = (trace: TraceStep[], report: TeamReport | null, state: string | undefined, copy: SavedCopy) => Check[]
const PROOF: Record<Fault, Proof> = {
  'lose-pages': (trace, report, state) => [...recoveredAll(trace, report), endsAs('complete', state)],

  'empty-answer': (trace, report, state) => [
    is('Contracts that arrived', '0', String(readIds(trace).length)),
    ...recoveredAll(trace, report),
    is('The report starts with', 'Nothing arrived', report?.problem.slice(0, 'Nothing arrived'.length) ?? 'No report'),
    endsAs('complete', state),
  ],

  'repeated-page': (trace, report, state) => {
    const read = readIds(trace)
    const twice = read.filter((id, index) => read.indexOf(id) !== index)
    const held = pick(trace, 'held').flatMap(({ ids }) => ids)
    const counted = pick(trace, 'compared').at(-1)?.saved
    return [
      reallyBroken(twice.length > 0),
      sameOnes('Repeated contracts held by the guard', twice, held),
      is('Contracts counted, each one once', String(publishedIds(trace).length), String(counted ?? 'not counted')),
      endsAs('being checked', state),
      reported(report),
    ]
  },

  'swapped-dates': (trace, report, state, copy) => {
    const [{ contracts }] = pick(trace, 'shown')
    const deadlineOf = new Map(copy.contracts.map(({ id, deadline }) => [id, deadline]))
    const damaged = contracts.filter(({ id, deadline }) => deadline !== deadlineOf.get(id)).map(({ id }) => id)
    const corrected = pick(trace, 'corrected').flatMap(({ ids }) => ids)
    const repeated = pick(trace, 'pattern').flatMap(({ ids }) => ids)
    return [
      reallyBroken(damaged.length > 0),
      sameOnes('Wrong dates corrected by the guard', damaged, corrected),
      sameOnes('Mistakes in the pattern', damaged.length >= PATTERN_FROM ? damaged : [], repeated),
      endsAs('corrected', state),
      reported(report),
    ]
  },

  'changed-article': (trace, report, state) => {
    const [{ saved, original }] = pick(trace, 'visited')
    const [change] = pick(trace, 'changed')
    const now = original?.text ?? ''
    const onlyIn = (sentences: string[] = [], here: string, there: string) =>
      yes(sentences.length > 0 && sentences.every((sentence) => here.includes(sentence) && !there.includes(sentence)))
    return [
      reallyBroken(original !== null && saved.text !== now),
      is('The old sentence is only in the saved copy', 'yes', onlyIn(change?.before, saved.text, now)),
      is('The new sentence is only in the original', 'yes', onlyIn(change?.after, now, saved.text)),
      endsAs('the original changed', state),
      reported(report),
    ]
  },

  'deleted-post': (trace, report, state) => {
    const [{ saved, original }] = pick(trace, 'visited')
    return [
      reallyBroken(original === null),
      is('The saved copy is still there', 'yes', yes(saved.text !== '')),
      endsAs('no longer online', state),
      reported(report),
    ]
  },

  none: (trace, report, state) => [
    sameOnes('Contracts that arrived', publishedIds(trace), readIds(trace)),
    is('Warnings for the client', 'none', state === undefined || state === 'complete' ? 'none' : state),
    is('Reports to the team', 'none', report ? 'one' : 'none'),
  ],
}

function rehearseGazette({ gazette, guardOn }: ForGuard): Ending {
  const published = readGazette(gazette)
  const text = breakGazette(gazette)
  const saved = readGazette(text)
  const lost = published.filter((id) => !saved.includes(id))
  const { sections, report, state } = guardOn ? checkGazette({ text, saved }) : { sections: [], report: null, state: undefined }
  const found = sections.flatMap(({ missing }) => missing.map(({ id }) => id))
  const checks = [
    reallyBroken(lost.length > 0),
    sameOnes('Lost notices found by the guard', lost, found),
    endsAs('complete', state),
    reported(report),
  ]
  return { checks, said: saidBy(report) }
}

const publishedIds = (trace: TraceStep[]) => pick(trace, 'published').flatMap(({ ids }) => ids)
const readIds = (trace: TraceStep[]) => pick(trace, 'read').flatMap(({ ids }) => ids)

function recoveredAll(trace: TraceStep[], report: TeamReport | null) {
  const read = readIds(trace)
  const lost = publishedIds(trace).filter((id) => !read.includes(id))
  const recovered = pick(trace, 'recovered').flatMap(({ ids }) => ids)
  return [
    reallyBroken(lost.length > 0),
    sameOnes('Contracts recovered by the guard', lost, recovered),
    is('Missing, as the report says', String(lost.length), String(report?.missing ?? 'No report')),
    is('Recovered, as the report says', String(lost.length), String(report?.recovered ?? 'No report')),
  ]
}

const is = (what: string, expected: string, got: string): Check => ({ what, expected, got, passed: expected === got })
const yes = (answer: boolean) => (answer ? 'yes' : 'no')
const total = (numbers: number[]) => numbers.reduce((sum, number) => sum + number, 0)
const count = (number: number) => number.toLocaleString('en-GB')
// Without this, a breaker that breaks nothing would make every rehearsal look good.
const reallyBroken = (broken: boolean) => is('The copy was really damaged', 'yes', yes(broken))
const reported = (report: TeamReport | null) => is('The team gets a report', 'yes', yes(report !== null))
const endsAs = (expected: string, state: string | undefined) => is('What the client is told', expected, state ?? 'nothing')

// The number is not enough: they must be the same ones.
function sameOnes(what: string, expected: string[], got: string[]): Check {
  const passed = [...expected].sort().join() === [...got].sort().join()
  const others = !passed && expected.length === got.length ? ', but not the same ones' : ''
  return { what, expected: String(expected.length), got: `${got.length}${others}`, passed }
}
