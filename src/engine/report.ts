// Writes what the client sees and what the team receives. It must not send anything to anyone.
import type { Document, TeamReport, TopicState } from './types'

/** The name of the topic, as a client would say it. */
export const TOPIC = 'Public contracts'

type ClientFacts = { state: TopicState | null; saved: number; late: number }

/** The message on the client's screen. The state is null when no guard has checked. */
export function clientMessage({ state, saved, late }: ClientFacts) {
  // Without a check, PIOS sees no problem. This calm message is exactly the danger that the demo shows.
  const title = `${TOPIC}: ${state ?? 'up to date'}`

  if (state === 'updating') return { title, text: `${saved} contracts are ready. We are checking the rest.` }
  if (state === 'incomplete') {
    return { title, text: `${saved} contracts are ready. We could not check the rest, so there may be more.` }
  }
  return { title, text: `${saved} open contracts for you.${late > 0 ? ` ${late} arrived late.` : ''}` }
}

type Findings = { missingByPage: Map<number, number>; recovered: number; reachedBookmark: boolean }

/** The report for the Codara team. It says what was seen, and never guesses the cause. */
export function writeReport({ missingByPage, recovered, reachedBookmark }: Findings): TeamReport {
  const pages = [...missingByPage.keys()].map(String)
  const missing = [...missingByPage.values()].reduce((sum, count) => sum + count, 0)
  const problems: string[] = []

  if (missing > 0) {
    const contracts = missing === 1 ? '1 contract' : `${missing} contracts`
    const from = `${pages.length === 1 ? 'page' : 'pages'} ${new Intl.ListFormat('en-GB').format(pages)}`
    problems.push(`${contracts} from ${from} did not arrive.`)
  }
  if (!reachedBookmark) problems.push('The original list could not be read back to the last known update.')

  return {
    problem: problems.join(' '),
    certainty: missing > 0 ? 'confirmed' : 'suspected',
    missing,
    recovered,
    suggestion: reachedBookmark
      ? 'Check why the reader missed them. It must bring every page back to the last known update.'
      : 'Read the original list again when it answers.',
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

/** The report for the Codara team about one saved text. It never repeats what the text says. */
export function writeDocumentReport({ kind, finding, sentences }: DocumentFindings): TeamReport {
  if (finding === 'gone') {
    return {
      problem: `A saved ${kind} is no longer online.`,
      certainty: 'confirmed',
      suggestion: 'Keep the copy, and check the alerts that used it.',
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
    suggestion: 'Check the alerts that used the old text.',
  }
}
