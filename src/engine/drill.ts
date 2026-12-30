// Runs every rehearsal: breaks a saved copy on purpose, and proves that the guard notices. It must never touch a client's system.
import { breakGazette } from './breaker'
import { checkGazette } from './gazetteGuard'
import { readGazette } from './gazetteReader'
import { PATTERN_FROM } from './matchGuard'
import { run } from './run'
import { pick } from './story'
import type { Examples, Fault, SavedCopy, TeamReport, TraceStep } from './types'

/** One thing that can go wrong, and what the guard must do about it. */
export type Rehearsal = { id: Fault | 'alone'; breaks: string; mustDo: string }

/** One comparison of the proof: what had to be true, and what the drill found. */
export type Check = { what: string; expected: string; got: string; passed: boolean }

/** How one rehearsal ended. `said` is what the team would read. It passes only if every check does. */
export type DrillResult = Rehearsal & { passed: boolean; said: string; checks: Check[] }

export const REHEARSALS: Rehearsal[] = [
  { id: 'lose-pages', breaks: 'Remove pages 2 and 3 of the list', mustDo: 'Find the gap, recover it and report it' },
  { id: 'empty-answer', breaks: 'Answer "all good" with an empty list', mustDo: 'Say that nothing arrived, not that nothing happened' },
  { id: 'repeated-page', breaks: 'Send page 1 twice', mustDo: 'Count each contract once, and hold the repeated ones' },
  { id: 'swapped-dates', breaks: 'Swap the day and the month of the deadlines', mustDo: 'Show what the source says, and report the pattern' },
  { id: 'changed-article', breaks: 'Change one sentence of an article', mustDo: 'Show the old and the new text' },
  { id: 'deleted-post', breaks: 'Delete a post', mustDo: 'Keep the copy, and say that it is no longer online' },
  { id: 'alone', breaks: 'Send a notice alone, not in a list', mustDo: 'Find it anyway, and report it' },
  { id: 'none', breaks: 'Break nothing', mustDo: 'Stay silent' },
]

type Options = { copy: SavedCopy; examples: Examples; gazette: string; guardOn: boolean }
type Ending = { checks: Check[]; report: TeamReport | null }

/** Runs all the rehearsals. The guard is never told what was broken. */
export function runDrill(options: Options): DrillResult[] {
  return REHEARSALS.map((rehearsal) => {
    try {
      const { checks, report } = rehearsal.id === 'alone' ? rehearseGazette(options) : rehearse(rehearsal.id, options)
      const said = report ? ['Report:', report.problem, report.pattern].filter(Boolean).join(' ') : 'No report.'
      return { ...rehearsal, passed: checks.every(({ passed }) => passed), said, checks }
    } catch {
      // A guard that stops protects nobody, so it counts as a failure. The other rehearsals still run.
      return { ...rehearsal, passed: false, said: 'The guard stopped with an error.', checks: [is('The guard finished', 'yes', 'no')] }
    }
  })
}

function rehearse(fault: Fault, { copy, examples, guardOn }: Options): Ending {
  const trace = run({ copy, examples, client: 'construction', fault, guardOn })
  const report = pick(trace, 'reported')[0]?.report ?? null
  const state = pick(trace, 'marked').at(-1)?.state
  return { checks: PROOF[fault](trace, report, state, copy), report }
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

function rehearseGazette({ gazette, guardOn }: Options): Ending {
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
  return { checks, report }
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
