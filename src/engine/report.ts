// Writes what the client sees and what the team receives. It must not send anything to anyone.
import { dayAndHour } from './format'
import type { Difference, Document, TeamReport, TopicState } from './types'

/** The name of the topic, as a client would say it. */
export const TOPIC = 'Public contracts'

type ClientFacts = {
  state: TopicState | null
  saved: number
  late: number
  /** Until when the source was checked. */
  upTo?: string
}

/** The message on the client's screen. The state is null when no guard has checked. */
export function clientMessage({ state, saved, late, upTo }: ClientFacts) {
  // Without a check, PIOS sees no problem. This calm message is exactly the danger that the demo shows.
  const title = `${TOPIC}: ${state ?? 'up to date'}`

  if (state === 'updating') return { title, text: `${saved} contracts are ready. We are checking the rest.` }
  if (state === 'incomplete') {
    return { title, text: `${saved} contracts are ready. We could not check the rest, so there may be more.` }
  }
  const parts = [`${saved} open contracts for you.`]
  if (late > 0) parts.push(`${late} arrived late.`)
  // The source never stops, so "complete" is true only until a moment.
  if (state === 'complete' && upTo) parts.push(`Checked up to ${dayAndHour(upTo)}.`)
  return { title, text: parts.join(' ') }
}

type Findings = {
  missingByPage: Map<number, number>
  recovered: number
  reachedBookmark: boolean
  /** How many contracts arrived more than once. */
  repeated?: number
  nothingArrived?: boolean
}

/** The report for the Codara team. It says what was seen, and never guesses the cause. */
export function writeReport({
  missingByPage,
  recovered,
  reachedBookmark,
  repeated = 0,
  nothingArrived = false,
}: Findings): TeamReport {
  const pages = [...missingByPage.keys()].map(String)
  const missing = [...missingByPage.values()].reduce((sum, count) => sum + count, 0)
  const problems: string[] = []

  if (missing > 0 && nothingArrived) {
    problems.push(`Nothing arrived, but the list has ${contractsOf(missing)}.`)
  } else if (missing > 0) {
    const from = `${pages.length === 1 ? 'page' : 'pages'} ${new Intl.ListFormat('en-GB').format(pages)}`
    problems.push(`${contractsOf(missing)} from ${from} did not arrive.`)
  }
  if (!reachedBookmark) problems.push('The original list could not be read back to the last known update.')
  if (repeated > 0) problems.push(`${contractsOf(repeated)} arrived more than once.`)

  return {
    problem: problems.join(' '),
    certainty: missing + repeated > 0 ? 'confirmed' : 'suspected',
    missing,
    recovered,
    suggestion: suggest(missing, reachedBookmark),
  }
}

function suggest(missing: number, reachedBookmark: boolean) {
  if (!reachedBookmark) return 'Read the original list again when it answers.'
  if (missing === 0) return 'Check why the reader saved them again. Each one is counted once.'
  return 'Check why the reader missed them. It must bring every page back to the last known update.'
}

const contractsOf = (count: number) => (count === 1 ? '1 contract' : `${count} contracts`)

type ScreenFacts = { state: TopicState | null; shown: number; corrected: number }

/** The message on the client's screen about the facts of its contracts. The state is null when no guard has compared them. */
export function screenMessage({ state, shown, corrected }: ScreenFacts) {
  const title = `${TOPIC}: ${state ?? 'up to date'}`
  if (state === 'corrected') {
    return { title, text: `${contractsOf(corrected)} had a wrong fact. Now ${corrected === 1 ? 'it shows' : 'they show'} what the source says.` }
  }
  if (state === 'being checked') return { title, text: 'We could not compare every contract with the source. Open the official page before you decide.' }
  return { title, text: `${shown} open contracts for you.` }
}

type ScreenFindings = {
  differences: Difference[]
  /** How many contracts could not be found in the source. */
  notCompared: number
  pattern: { how: string; count: number } | null
}

/** The report for the Codara team about what a client saw. It counts the mistakes, and never repeats what the client saw. */
export function writeScreenReport({ differences, notCompared, pattern }: ScreenFindings): TeamReport {
  const wrong = differences.length
  const problems: string[] = []
  if (wrong > 0) problems.push(`${wrong === 1 ? '1 fact' : `${wrong} facts`} on the screen did not match the source.`)
  if (notCompared > 0) problems.push(`${contractsOf(notCompared)} could not be compared with the source.`)

  const report: TeamReport = {
    problem: problems.join(' '),
    certainty: wrong > 0 ? 'confirmed' : 'suspected',
    suggestion: 'Compare again when the source answers.',
  }
  if (wrong === 0) return report
  if (!pattern) {
    return {
      ...report,
      pattern: wrong === 1 ? 'None yet. One mistake can be an accident.' : 'None yet. Too few of the mistakes are the same.',
      suggestion: 'Compare these contracts by hand with their official pages.',
    }
  }
  return {
    ...report,
    pattern: `The same mistake in ${pattern.count === wrong ? 'all ' : ''}${pattern.count}${pattern.count === wrong ? '' : ` of ${wrong}`}: ${pattern.how}.`,
    suggestion: 'Correct how this fact is read. Then look for the same mistake in every client that uses this source.',
  }
}

type DocumentFacts = { topic: string; kind: Document['kind']; state: TopicState | null }

/** The message on the client's screen about one saved text. The state is null when no guard has checked. */
export function documentMessage({ topic, kind, state }: DocumentFacts) {
  const title = `${topic}: ${state ?? 'up to date'}`
  if (state === 'the original changed') {
    return { title, text: 'The new text is next to the one you had. Read it before you decide.' }
  }
  if (state === 'no longer online') return { title, text: 'The original is gone. We keep the saved copy for you.' }
  if (state === 'updating') return { title, text: 'We are checking the original. The saved copy may be old.' }
  return { title, text: `The saved ${kind} is ready for you.` }
}

type DocumentFindings = { kind: Document['kind']; finding: 'changed' | 'gone' | 'no answer'; sentences: number }

/** The report for the Codara team about one saved text. It never repeats what the text says. A change of the source is a note, because PIOS did nothing wrong. */
export function writeDocumentReport({ kind, finding, sentences }: DocumentFindings): TeamReport {
  if (finding === 'gone') {
    return {
      problem: `A saved ${kind} is no longer online.`,
      certainty: 'confirmed',
      note: true,
      suggestion: 'Nothing to correct in the code. Check the alerts that used the copy. If many texts of this source disappear together, look for a cause.',
    }
  }
  if (finding === 'no answer') {
    return {
      problem: `The source of a saved ${kind} did not answer.`,
      certainty: 'suspected',
      suggestion: 'Ask again. Until it answers, nobody knows if the text changed or is gone.',
    }
  }
  // Moving sentences around changes a text without changing any sentence.
  const what = sentences === 0 ? 'The order' : sentences === 1 ? '1 sentence' : `${sentences} sentences`
  return {
    problem: `${what} of a saved ${kind} changed after it was read.`,
    certainty: 'confirmed',
    note: true,
    suggestion: 'Nothing to correct in the code. Check the alerts that used the old text. If many texts of this source change together, look for a cause.',
  }
}

type GazetteFindings = { published: number; recovered: number; unread: number; alone: boolean }

/** The report for the Codara team about one issue of the gazette. It names a shape only when every lost notice had it. */
export function writeGazetteReport({ published, recovered, unread, alone }: GazetteFindings): TeamReport {
  const missing = recovered + unread
  if (missing === 0) {
    return {
      problem: 'The gazette answered, but no notice was found in it.',
      certainty: 'suspected',
      suggestion: 'Open the official page of that day, and compare it with the file.',
    }
  }

  const problems = [`${missing} of ${published} notices did not arrive.`]
  const sameShape = recovered > 0 && alone
  if (sameShape) {
    problems.push(`${recovered === 1 ? 'It' : 'Each one'} was in a part of the file with a single element, not a list.`)
  }
  if (unread > 0) problems.push(`${unread} could not be read from the file.`)

  return {
    problem: problems.join(' '),
    certainty: 'confirmed',
    missing,
    recovered,
    suggestion: sameShape
      ? 'Make the reader accept a single element as well as a list. Then check the same day again.'
      : 'Check why the reader missed them, and then check the same day again.',
  }
}
