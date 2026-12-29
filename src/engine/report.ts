// Writes what the client sees and what the team receives. It must not send anything to anyone.
import type { TeamReport, TopicState } from './types'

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
