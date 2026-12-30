// Turns a trace into scenes that a person can follow. It must take every number and state from the trace.
import { euros } from './format'
import { LIST_NOTES, comparedNote, type Note } from './howItWorks'
import { clientMessage } from './report'
import type { ClientId, Contract, TeamReport, TopicState, TraceStep } from './types'

/** One moment of any story: the words, and what each side sees. */
export type Moment = {
  headline: string
  text: string
  /** How this step works, or would work in a real PIOS. */
  how: Note
  guard: string
  guardState: 'off' | 'waiting' | 'alert' | 'solved'
  client: { title: string; text: string } | null
  clientState: TopicState | null
  report: TeamReport | null
  /** What the team panel says while there is no report. */
  teamNote: string
  /** Only in the last scene: what the client decides with. */
  result: string | null
}

/** One moment of the story of the contracts, and where each one is. */
export type Scene = Moment & {
  reader: string
  /** The contracts in the client's PIOS, and which of them arrived late. */
  saved: string[]
  late: string[]
  /** The contracts that the guard has noticed are missing. */
  missing: string[]
  /** How many there should be. Null until the guard has compared. */
  total: number | null
}

/** What is wrong with a calm screen when the guard is off. */
export const NOBODY_KNOWS =
  'The screen says that everything is up to date. Nobody receives a report, because nobody knows. Turn the guard on to see the difference.'

/** What the team panel says before there is a report. */
export const NOTES = {
  nothing: 'Nothing. No failure has been noticed.',
  working: 'The guard is still working. Its report comes at the end.',
  healthy: 'Nothing. There is no failure to report.',
}

const KIND: Record<ClientId, string> = { construction: 'construction', software: 'software and IT' }

/** Tells what happened, one scene at a time. Each scene starts from the one before it. */
export function tellStory(trace: TraceStep[], contracts: Contract[], client: ClientId): Scene[] {
  const published = pick(trace, 'published').flatMap(({ ids }) => ids)
  const read = pick(trace, 'read').flatMap(({ ids }) => ids)
  const lastPageRead = pick(trace, 'stopped')[0].page
  const comparisons = pick(trace, 'compared')
  const states = pick(trace, 'marked').map(({ state }) => state)
  const upTo = pick(trace, 'audited')[0]?.audit.window.upTo

  const inList = contracts.filter(({ id }) => published.includes(id))
  const pages = Math.max(...inList.map(({ page }) => page))
  const unseen = inList.filter(({ id }) => !read.includes(id))
  const guarded = comparisons.length > 0

  const start: Scene = {
    headline: `${published.length} ${KIND[client]} contracts are open to offers.`,
    text: `Each square is a real public contract. The official list splits them into ${pages} pages.`,
    how: LIST_NOTES.source,
    reader: 'Waiting',
    guard: guarded ? 'Waiting' : 'Off',
    guardState: guarded ? 'waiting' : 'off',
    saved: [],
    late: [],
    missing: [],
    total: null,
    client: null,
    clientState: null,
    report: null,
    teamNote: NOTES.nothing,
    result: null,
  }

  const stoppedEarly = lastPageRead < pages
  const reading: Scene = {
    ...start,
    headline: stoppedEarly
      ? `The reader stops after page ${lastPageRead} of ${pages}.`
      : `The reader brings all ${pages} pages.`,
    text: stoppedEarly
      ? 'This can happen when a program restarts, or when a page does not load. It keeps what it has and ends normally.'
      : 'It goes back through the list until it reaches the last contract already known.',
    how: stoppedEarly ? LIST_NOTES.stopped : LIST_NOTES.bookmark,
    reader: `Read ${lastPageRead} of ${pages} pages`,
    saved: read,
    client: clientMessage({ state: null, saved: read.length, late: 0 }),
  }

  const believed: Scene = { ...reading, reader: 'Finished, no error', ...whatPiosShows(read, published, unseen, inList, guarded) }
  const decidesWith = (count: number) => `Decides with ${count} of ${published.length} contracts`
  if (!guarded) return [start, reading, { ...believed, result: decidesWith(read.length) }]

  const [first] = comparisons
  const last = comparisons.at(-1)!
  const compared: Scene = {
    ...believed,
    headline: 'The guard compares the list with what PIOS saved.',
    text: `It asks the original list, back to the last contract already known. ${
      first.missing.length > 0 ? `${contractsOf(first.missing.length)} never arrived.` : 'It could not read far enough to be sure.'
    }`,
    how: comparedNote(first.published, first.saved),
    guard: first.missing.length > 0 ? `${first.missing.length} missing` : 'Not sure',
    guardState: 'alert',
    missing: first.missing,
    total: first.published,
    client: clientMessage({ state: states[0], saved: read.length, late: 0, upTo }),
    clientState: states[0],
    teamNote: NOTES.working,
  }

  if (states[0] === 'complete') {
    const healthy: Scene = {
      ...compared,
      headline: 'The guard compares, and nothing is missing.',
      text: `${first.published} published, ${first.saved} saved. The guard stays silent when all is well.`,
      guard: `${first.saved} of ${first.published}`,
      guardState: 'solved',
      teamNote: NOTES.healthy,
      result: decidesWith(first.saved),
    }
    return [start, reading, believed, healthy]
  }

  const late = pick(trace, 'recovered').flatMap(({ ids }) => ids)
  const recovering: Scene = {
    ...compared,
    headline: `It goes back and brings the ${late.length === 1 ? '' : `${late.length} `}missing contract${late.length === 1 ? '' : 's'}.`,
    text: `The original is available, so there is no reason to wait. Then it counts again: ${last.published} published, ${last.saved} saved.`,
    how: LIST_NOTES.recovered,
    guard: 'Recovering',
    saved: [...read, ...late],
    late,
    missing: last.missing,
  }

  const before = late.length > 0 ? recovering : compared
  const state = states.at(-1)!
  const solved = state === 'complete'
  const end: Scene = {
    ...before,
    headline: solved
      ? 'The client gets a calm answer. The team gets a report.'
      : 'The client knows that something is missing. The team gets a report.',
    text: solved
      ? 'It was solved, and it is still reported. If the cause stays, it will happen again.'
      : 'The guard could not recover everything, so it does not say that the topic is complete.',
    how: LIST_NOTES.team,
    guard: `${last.saved} of ${last.published}`,
    guardState: solved ? 'solved' : 'alert',
    client: clientMessage({ state, saved: last.saved, late: late.length, upTo }),
    clientState: state,
    report: pick(trace, 'reported')[0].report,
    result: decidesWith(last.saved),
  }

  return late.length > 0 ? [start, reading, believed, compared, recovering, end] : [start, reading, believed, compared, end]
}

// The third scene: what the client believes. It is the last one when the guard is off.
function whatPiosShows(read: string[], published: string[], unseen: Contract[], inList: Contract[], guarded: boolean) {
  if (unseen.length === 0) {
    return { headline: `PIOS shows ${contractsOf(read.length)}.`, text: 'No error appears, and everything arrived.', how: LIST_NOTES.noProof }
  }
  if (!guarded) {
    return {
      headline: `Without the guard, the client decides with ${read.length} of ${published.length}.`,
      text: NOBODY_KNOWS,
      how: LIST_NOTES.noAlarm,
    }
  }
  const largest = byAmount(unseen)
  const which = largest === byAmount(inList) ? 'including the largest one, worth' : 'and the largest of them is worth'
  return {
    headline: `PIOS shows ${contractsOf(read.length)}, and nothing looks wrong.`,
    text: `No error appears. The client does not know about ${unseen.length} ${unseen.length === 1 ? 'other' : 'others'}, ${which} ${euros(largest.amountEur)} before tax.`,
    how: LIST_NOTES.noAlarm,
  }
}

const byAmount = (contracts: Contract[]) => contracts.reduce((a, b) => (b.amountEur > a.amountEur ? b : a))

/** A number of contracts, such as "1 contract". */
export const contractsOf = (count: number) => (count === 1 ? '1 contract' : `${count} contracts`)

/** One story in two acts: the reading without the guard, and then the rest of the same reading with it. */
export function inTwoActs<One extends Moment>(without: One[], guarded: One[]) {
  return { scenes: [...without, ...guarded.slice(without.length)], guardFrom: without.length }
}

/** The steps of one kind, in order. */
export function pick<Kind extends TraceStep['kind']>(trace: TraceStep[], kind: Kind) {
  return trace.filter((step): step is Extract<TraceStep, { kind: Kind }> => step.kind === kind)
}
