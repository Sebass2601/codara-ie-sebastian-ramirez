// The short technical note of each scene. It must say "In a real PIOS" for anything that this demo does not do.
import { CONCEPTS, type Concept } from './concepts'
import { LAST_DAY, PLAN } from './schedule'

/** The parts of PIOS that a piece of information crosses, in order. The gate is what the guard adds. */
export type Stage = 'source' | 'reader' | 'gate' | 'client'

/** A note that explains how one step works, for a reader who does not write code, and where its code is. */
export type Note = {
  title: string
  text: string
  /** The name that an engineer would give to this step. */
  concept: Concept
  /** Where in the pipeline it happens. */
  stage: Stage
  /** The real file that does this step, and what it does there. */
  script: { file: string; does: string }
}

/** How often the guard would visit a text again. A proposal: this demo has no timer. */
export const HOW_OFTEN = `In a real PIOS, it would look again after ${PLAN[0]} hour, and then wait twice as long each time, for ${LAST_DAY} days.`

/** Why the visits become less frequent, in words for the client. */
export const WHY_THIS_PLAN = 'This keeps clients up to date without overloading the guard. Search engines call this a crawl budget.'

const TEAM = 'What the team does with it'

/** The notes of the story of the contracts. */
export const LIST_NOTES = {
  source: {
    title: 'Where the data comes from',
    text: 'The source publishes its list in XML, a format for programs. PIOS would turn it into notes, so the client never sees it. Each contract has an id. This demo reads a saved copy.',
    concept: CONCEPTS.pagedFeed,
    stage: 'source',
    script: { file: 'data/contracts.json', does: 'The saved copy of the real list.' },
  },
  stopped: {
    title: 'How pages get lost',
    text: 'A program asks for one page after another. If it stops halfway, what it has still looks like a finished list. In this demo, the cut is made on purpose.',
    concept: CONCEPTS.faultInjection,
    stage: 'reader',
    script: { file: 'src/engine/breaker.ts', does: 'Makes the cut on purpose. The reader does not know.' },
  },
  bookmark: {
    title: 'How the reader knows where to stop',
    text: 'It keeps a bookmark: the newest update saved last time. It reads from the newest page back to that point.',
    concept: CONCEPTS.watermark,
    stage: 'reader',
    script: { file: 'src/engine/reader.ts', does: 'Asks for each page, and stops at the bookmark.' },
  },
  noAlarm: {
    title: 'Why no alarm goes off',
    text: 'Usual alarms look for errors. Here the program ended normally and saved valid contracts, so its exit code is zero: all went well.',
    concept: CONCEPTS.exitCode,
    stage: 'client',
    script: { file: 'src/engine/reader.ts', does: 'Ends without an error when there is no next page.' },
  },
  noProof: {
    title: 'Why this is not proof yet',
    text: 'Ending without an error does not show that everything arrived. Only a comparison with the source can show it.',
    concept: CONCEPTS.endToEnd,
    stage: 'client',
    script: { file: 'src/engine/reader.ts', does: 'Reads the pages, but does not check them.' },
  },
  recovered: {
    title: 'How it gets them back',
    text: 'It asks only for the pages with missing ids, and saves each contract once, even if the recovery runs twice. Then it counts again, because trying is not proof.',
    concept: CONCEPTS.backfill,
    stage: 'gate',
    script: { file: 'src/engine/guard.ts', does: 'Asks for the pages again, and counts again.' },
  },
  team: {
    title: TEAM,
    text: 'The report gives the completeness before and after. The team finds the cause, corrects it and repeats the failure in a drill. Then every client gets the better version.',
    concept: CONCEPTS.completeness,
    stage: 'client',
    script: { file: 'src/engine/report.ts', does: 'Writes the report with the counts of the guard.' },
  },
} satisfies Record<string, Note>

/** When the guard checks a list, with the numbers of this reading. */
export const comparedNote = (published: number, saved: number): Note => ({
  title: 'When and how it checks',
  text: `In a real PIOS, it would run after every reading, outside the reader. It walks the list on its own, back to the bookmark, and compares ids: ${published} published, ${saved} saved.`,
  concept: CONCEPTS.outOfBand,
  stage: 'gate',
  script: { file: 'src/engine/guard.ts', does: 'Reads the list with its own code, not with the reader.' },
})

/** The notes of the story of what the client sees. */
export const MATCH_NOTES = {
  source: {
    title: 'What the source gives',
    text: 'The official list gives the title, the public body, the amount and the deadline. A program reads them and draws the screen of the client.',
    concept: CONCEPTS.dataContract,
    stage: 'source',
    script: { file: 'src/engine/reader.ts', does: 'Turns each contract into fields, such as its deadline.' },
  },
  swapped: {
    title: 'How a date changes',
    text: '11/02 is 11 February in Spain and 2 November in the United States. In this demo, the swap is made on purpose. We do not know if PIOS has this problem.',
    concept: CONCEPTS.dates,
    stage: 'reader',
    script: { file: 'src/engine/breaker.ts', does: 'Swaps the day and the month on purpose.' },
  },
  noAlarm: {
    title: 'Why it is so hard to see',
    text: 'There is no month 13, so only the days from 1 to 12 can go wrong. Most of the screen is right, and that makes people trust the rest.',
    concept: CONCEPTS.corruption,
    stage: 'client',
    script: { file: 'src/engine/report.ts', does: 'Writes the calm message that the client reads.' },
  },
  compared: {
    title: 'When and how it checks',
    text: 'In a real PIOS, it would run before the client sees new information. It asks the source again and compares each fact, one by one.',
    concept: CONCEPTS.endToEnd,
    stage: 'gate',
    script: { file: 'src/engine/matchGuard.ts', does: 'Compares each field on the screen with the source.' },
  },
  pattern: {
    title: 'How it finds a pattern',
    text: 'It asks how each fact is wrong, and groups the equal answers. From three, it calls them a pattern. It says what it sees, and does not guess the cause.',
    concept: CONCEPTS.grouping,
    stage: 'gate',
    script: { file: 'src/engine/matchGuard.ts', does: 'Puts equal mistakes in groups, and counts them.' },
  },
  team: {
    title: TEAM,
    text: 'The report has counts, not the contracts of the client. With the pattern, the team knows where to look, and can check every client that uses the same source.',
    concept: CONCEPTS.postmortem,
    stage: 'client',
    script: { file: 'src/engine/report.ts', does: 'Writes the report, with the pattern.' },
  },
} satisfies Record<string, Note>

/** The notes of the stories of one saved text. */
export const TEXT_NOTES = {
  source: {
    title: 'Where the text comes from',
    text: 'In a real PIOS, this would be a public page or an official feed. In this demo, the text is a saved file.',
    concept: CONCEPTS.versions,
    stage: 'source',
    script: { file: 'data/examples.json', does: 'The invented article and post, saved as JSON.' },
  },
  copied: {
    title: 'What the copy needs',
    text: 'In a real PIOS, it would be saved with its address and the time of the visit. With them, a program can find the same original again.',
    concept: CONCEPTS.provenance,
    stage: 'reader',
    script: { file: 'src/engine/reader.ts', does: 'Opens the text, and gives it to PIOS.' },
  },
  schedule: {
    title: 'When the guard goes back',
    text: `${HOW_OFTEN} It would also check before an alert uses the text.`,
    concept: CONCEPTS.crawlBudget,
    stage: 'source',
    script: { file: 'src/engine/schedule.ts', does: 'Decides when to go back. This demo has no timer.' },
  },
  noVisit: {
    title: 'Why nobody finds out',
    text: 'A saved copy does not update itself. If no program goes back to the original, any difference stays hidden.',
    concept: CONCEPTS.stale,
    stage: 'source',
    script: { file: 'src/engine/breaker.ts', does: 'Changes the original on purpose, and never the copy.' },
  },
  gone: {
    title: 'How it knows',
    text: 'Websites answer with a code: 404 or 410 means that it is gone. Silence proves nothing. In a real PIOS, it would ask again before saying so.',
    concept: CONCEPTS.gone,
    stage: 'gate',
    script: { file: 'src/engine/guard.ts', does: 'Tells “it does not exist” from “no answer”.' },
  },
  noAnswer: {
    title: 'Why it does not guess',
    text: 'The problem may be the connection, or the website itself. In a real PIOS, it would try again later.',
    concept: CONCEPTS.retry,
    stage: 'gate',
    script: { file: 'src/engine/guard.ts', does: 'Treats silence as “not sure”, and never as “gone”.' },
  },
  team: {
    title: TEAM,
    text: 'The source changed, and not PIOS, so there is no code to correct. The team checks the alerts that used this text, for every client. If many change or disappear together, the reader may be the cause.',
    concept: CONCEPTS.lineage,
    stage: 'client',
    script: { file: 'src/engine/report.ts', does: 'Writes the report with what the guard found.' },
  },
} satisfies Record<string, Note>

/** How the guard compares two texts, with their real fingerprints. */
export const fingerprintNote = (saved: string, original: string): Note => ({
  title: 'How it finds the change',
  text:
    saved === original
      ? `It turns each text into a fingerprint. Both are ${saved.slice(0, 8)}, so not one letter has changed.`
      : `It turns each text into a fingerprint: ${saved.slice(0, 8)} saved, ${original.slice(0, 8)} now. They are different, so it looks for the sentences that changed.`,
  concept: CONCEPTS.hash,
  stage: 'gate',
  script: { file: 'src/engine/guard.ts', does: 'Compares the fingerprints, and then each sentence.' },
})
