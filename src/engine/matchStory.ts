// Turns the trace of what a client saw into scenes. It must take every number and state from the trace.
import { day, euros } from './format'
import { MATCH_NOTES } from './howItWorks'
import { screenMessage } from './report'
import { NOBODY_KNOWS, NOTES, contractsOf, pick, type Moment } from './story'
import type { Contract, TraceStep } from './types'

/** One moment of this story: one contract seen from close, and where the rest are. */
export type MatchScene = Moment & {
  /** The same deadline in the source and on the screen. Null before PIOS shows it. */
  example: { id: string; title: string; url: string; source: string; shown: string | null }
  /** Every contract that the client can see. */
  ids: string[]
  /** The contracts that the guard has found to be wrong, and the ones it has corrected. */
  wrong: string[]
  corrected: string[]
  pattern: { how: string; count: number } | null
}

const DAY_MS = 86_400_000

/** Tells what happened between the source and the client's screen, one scene at a time. */
export function tellMatchStory(trace: TraceStep[], contracts: Contract[]): MatchScene[] {
  const shown = pick(trace, 'shown')[0].contracts
  const shownDeadline = new Map(shown.map(({ id, deadline }) => [id, deadline]))
  const original = largestOf(contracts.filter(({ id, deadline }) => shownDeadline.has(id) && shownDeadline.get(id) !== deadline))
  const example = {
    id: original.id,
    title: original.title,
    url: original.url,
    source: original.deadline,
    shown: shownDeadline.get(original.id)!,
  }
  const guarded = pick(trace, 'differs').length > 0
  const message = (state: 'corrected' | 'being checked' | null, corrected = 0) =>
    screenMessage({ state, shown: shown.length, corrected })

  const start: MatchScene = {
    headline: `The source says ${day(example.source)}.`,
    text: `That is the last day to send an offer for this real contract, worth ${euros(original.amountEur)} before tax.`,
    how: MATCH_NOTES.source,
    guard: guarded ? 'Waiting' : 'Off',
    guardState: guarded ? 'waiting' : 'off',
    client: null,
    clientState: null,
    report: null,
    teamNote: NOTES.nothing,
    result: null,
    example: { ...example, shown: null },
    ids: shown.map(({ id }) => id),
    wrong: [],
    corrected: [],
    pattern: null,
  }

  const copied: MatchScene = {
    ...start,
    headline: `PIOS shows ${day(example.shown)}.`,
    text: 'A program took the day for the month. Both are real dates, so nothing stops it.',
    how: MATCH_NOTES.swapped,
    client: message(null),
    example,
  }

  const days = Math.round((Date.parse(example.shown.slice(0, 10)) - Date.parse(example.source.slice(0, 10))) / DAY_MS)
  const believed: MatchScene = {
    ...copied,
    headline: guarded
      ? 'Every contract is there, and nothing looks wrong.'
      : `Without the guard, the client plans for a date ${Math.abs(days)} days too ${days > 0 ? 'late' : 'early'}.`,
    text: guarded ? 'No page is missing and no error appears. Counting the contracts would not find this.' : NOBODY_KNOWS,
    how: MATCH_NOTES.noAlarm,
  }
  if (!guarded) return [start, copied, { ...believed, result: `Plans for ${day(example.shown)}` }]

  const { checked, differences } = pick(trace, 'differs')[0]
  const wrong = [...new Set(differences.map(({ id }) => id))]
  const compared: MatchScene = {
    ...believed,
    headline: 'The guard checks every fact that the client sees.',
    text: `It compares the title, the public body, the amount and the deadline of ${contractsOf(checked)} with the source. ${wrong.length} ${wrong.length === 1 ? 'does' : 'do'} not match.`,
    how: MATCH_NOTES.compared,
    guard: `${wrong.length} do not match`,
    guardState: 'alert',
    teamNote: NOTES.working,
    wrong,
  }

  const found = pick(trace, 'pattern')[0]
  const patterned: MatchScene[] = found
    ? [
        {
          ...compared,
          headline:
            found.ids.length === differences.length
              ? `The ${found.ids.length} mistakes are all the same.`
              : `${found.ids.length} of the ${differences.length} mistakes are the same.`,
          text: `In each one: ${found.how}. One mistake can be an accident. The same mistake ${found.ids.length} times has a cause.`,
          how: MATCH_NOTES.pattern,
          guard: 'Pattern found',
          pattern: { how: found.how, count: found.ids.length },
        },
      ]
    : []

  const corrected = pick(trace, 'corrected').flatMap(({ ids }) => ids)
  const state = pick(trace, 'marked')[0].state === 'corrected' ? 'corrected' : 'being checked'
  const end: MatchScene = {
    ...(patterned[0] ?? compared),
    headline: found
      ? 'The client sees the right dates. Codara gets the pattern.'
      : 'The client sees what the source says. Codara gets a report.',
    text: 'The client knows which contracts were wrong. The team can correct the cause once, for every client.',
    how: MATCH_NOTES.team,
    guard: `${corrected.length} corrected`,
    guardState: state === 'corrected' ? 'solved' : 'alert',
    client: message(state, corrected.length),
    clientState: state,
    report: pick(trace, 'reported')[0].report,
    example: { ...example, shown: corrected.includes(example.id) ? example.source : example.shown },
    wrong: wrong.filter((id) => !corrected.includes(id)),
    corrected,
    result: `Plans for ${day(corrected.includes(example.id) ? example.source : example.shown)}`,
  }
  return [start, copied, believed, compared, ...patterned, end]
}

const largestOf = (contracts: Contract[]) => contracts.reduce((a, b) => (b.amountEur > a.amountEur ? b : a))
