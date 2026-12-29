// Runs every rehearsal: breaks a saved copy on purpose, and proves that the guard notices. It must never touch a client's system.
import { breakGazette } from './breaker'
import { checkGazette } from './gazetteGuard'
import { readGazette } from './gazetteReader'
import { run } from './run'
import { pick } from './story'
import type { Examples, Fault, SavedCopy, TeamReport, TraceStep } from './types'

/** One thing that can go wrong, and what the guard must do about it. */
export type Rehearsal = { id: Fault | 'alone'; breaks: string; mustDo: string }

/** How one rehearsal ended. `said` is what the team would read. */
export type DrillResult = Rehearsal & { passed: boolean; said: string }

export const REHEARSALS: Rehearsal[] = [
  { id: 'lose-pages', breaks: 'Remove pages 2 and 3 of the list', mustDo: 'Find the gap, recover it and report it' },
  { id: 'empty-answer', breaks: 'Answer "all good" with an empty list', mustDo: 'Say that nothing arrived, not that nothing happened' },
  { id: 'repeated-page', breaks: 'Send page 1 twice', mustDo: 'Count each contract once, and hold the repeated ones' },
  { id: 'changed-article', breaks: 'Change one sentence of an article', mustDo: 'Show the old and the new text' },
  { id: 'deleted-post', breaks: 'Delete a post', mustDo: 'Keep the copy, and say that it is no longer online' },
  { id: 'alone', breaks: 'Send a notice alone, not in a list', mustDo: 'Find it anyway, and report it' },
  { id: 'none', breaks: 'Break nothing', mustDo: 'Stay silent' },
]

type Options = { copy: SavedCopy; examples: Examples; gazette: string; guardOn: boolean }
type Ending = { passed: boolean; report: TeamReport | null }

/** Runs all the rehearsals. The guard is never told what was broken. */
export function runDrill(options: Options): DrillResult[] {
  return REHEARSALS.map((rehearsal) => {
    try {
      const { passed, report } = rehearsal.id === 'alone' ? rehearseGazette(options) : rehearse(rehearsal.id, options)
      return { ...rehearsal, passed, said: report ? `Report: ${report.problem}` : 'No report.' }
    } catch {
      // A guard that stops protects nobody, so it counts as a failure. The other rehearsals still run.
      return { ...rehearsal, passed: false, said: 'The guard stopped with an error.' }
    }
  })
}

function rehearse(fault: Fault, { copy, examples, guardOn }: Options): Ending {
  const trace = run({ copy, examples, client: 'construction', fault, guardOn })
  const report = pick(trace, 'reported')[0]?.report ?? null
  const state = pick(trace, 'marked').at(-1)?.state
  return { passed: PROOF[fault](trace, report, state), report }
}

// What must be true at the end. It is measured against the original and the damaged reading, not against the guard's own words.
const PROOF: Record<Fault, (trace: TraceStep[], report: TeamReport | null, state?: string) => boolean> = {
  'lose-pages': (trace, report, state) => recoveredAll(trace, report) && state === 'complete',

  'empty-answer': (trace, report, state) =>
    readIds(trace).length === 0 && recoveredAll(trace, report) && state === 'complete' && report!.problem.startsWith('Nothing arrived'),

  'repeated-page': (trace, report, state) => {
    const read = readIds(trace)
    const twice = read.filter((id, index) => read.indexOf(id) !== index)
    const held = pick(trace, 'held').flatMap(({ ids }) => ids)
    const counted = pick(trace, 'compared').at(-1)?.saved
    return twice.length > 0 && sameIds(held, twice) && counted === publishedIds(trace).length && state === 'being checked' && report !== null
  },

  'changed-article': (trace, report, state) => {
    const [{ saved, original }] = pick(trace, 'visited')
    const [change] = pick(trace, 'changed')
    if (!change || !original || report === null) return false
    const onlyIn = (sentences: string[], here: string, there: string) =>
      sentences.length > 0 && sentences.every((sentence) => here.includes(sentence) && !there.includes(sentence))
    return (
      onlyIn(change.before, saved.text, original.text) &&
      onlyIn(change.after, original.text, saved.text) &&
      state === 'the original changed'
    )
  },

  'deleted-post': (trace, report, state) => {
    const [{ saved, original }] = pick(trace, 'visited')
    return saved.text !== '' && original === null && state === 'no longer online' && report !== null
  },

  none: (trace, report, state) =>
    report === null && sameIds(readIds(trace), publishedIds(trace)) && (state === undefined || state === 'complete'),
}

function rehearseGazette({ gazette, guardOn }: Options): Ending {
  const published = readGazette(gazette)
  const text = breakGazette(gazette)
  const saved = readGazette(text)
  if (!guardOn) return { passed: saved.length === published.length, report: null }

  const { sections, report, state } = checkGazette({ text, saved })
  const found = sections.flatMap(({ missing }) => missing.map(({ id }) => id))
  const lost = published.filter((id) => !saved.includes(id))
  return { passed: lost.length > 0 && sameIds(found, lost) && state === 'complete' && report !== null, report }
}

const publishedIds = (trace: TraceStep[]) => pick(trace, 'published').flatMap(({ ids }) => ids)
const readIds = (trace: TraceStep[]) => pick(trace, 'read').flatMap(({ ids }) => ids)

function recoveredAll(trace: TraceStep[], report: TeamReport | null) {
  const read = readIds(trace)
  const lost = publishedIds(trace).filter((id) => !read.includes(id))
  const recovered = pick(trace, 'recovered').flatMap(({ ids }) => ids)
  return lost.length > 0 && sameIds(recovered, lost) && report?.missing === lost.length && report.recovered === lost.length
}

const sameIds = (some: string[], others: string[]) => [...some].sort().join() === [...others].sort().join()
