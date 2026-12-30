// Turns the trace of one saved text into scenes. It must take every state and every sentence from the trace.
import { sentencesOf, wordsThatDiffer } from './format'
import { HOW_OFTEN, TEXT_NOTES, WHY_THIS_PLAN, fingerprintNote } from './howItWorks'
import { documentMessage } from './report'
import { NOBODY_KNOWS, NOTES, pick, type Moment } from './story'
import type { Document, TraceStep } from './types'

/** One moment of the story of a text: the original, the copy in PIOS and the sentences that differ. */
export type DocumentScene = Moment & {
  /** Null when it does not exist, or before PIOS has saved it. */
  original: Document | null
  saved: Document | null
  /** The sentences that are only in the old text, and only in the new one. */
  before: string[]
  after: string[]
  /** The first words that changed, for the person who follows the story. Null while both texts are the same. */
  change: Change | null
}

type Change = { oldSentence: string; newSentence: string; oldWords: string; newWords: string }

/** Tells what happened to one saved text, one scene at a time. */
export function tellDocumentStory(trace: TraceStep[]): DocumentScene[] {
  const { saved, original } = pick(trace, 'visited')[0]
  const { kind, topic } = saved
  const name = kind === 'article' ? 'An article' : 'A post'
  const state = pick(trace, 'marked')[0]?.state ?? null
  const guarded = state !== null
  const change = original && firstChange(saved, original)
  const same = original?.text === saved.text && original.heading === saved.heading

  const start: DocumentScene = {
    headline: `${name} is online.`,
    text: `The ${kind} is an ${saved.label}, because real ones belong to real people.`,
    how: TEXT_NOTES.source,
    guard: guarded ? 'Waiting' : 'Off',
    guardState: guarded ? 'waiting' : 'off',
    client: null,
    clientState: null,
    report: null,
    teamNote: NOTES.nothing,
    result: null,
    original: saved,
    saved: null,
    before: [],
    after: [],
    change: null,
  }

  const copied: DocumentScene = {
    ...start,
    headline: `PIOS saves a copy of the ${kind}.`,
    text: 'The client reads that copy, and decides with it.',
    how: TEXT_NOTES.copied,
    saved,
    client: documentMessage({ topic, kind, state: null }),
  }

  const later: DocumentScene = {
    ...copied,
    original,
    change,
    how: guarded ? TEXT_NOTES.schedule : TEXT_NOTES.noVisit,
    ...whatHappensLater(kind, original, same, guarded, change),
  }
  if (!guarded) return [start, copied, { ...later, result: original ? 'Decides with the old text' : `Trusts a ${kind} that is gone` }]

  const found = pick(trace, 'changed')[0]
  const prints = pick(trace, 'fingerprinted')[0]
  const report = pick(trace, 'reported')[0]?.report ?? null
  const checked = { client: documentMessage({ topic, kind, state }), clientState: state }

  if (found) {
    const count = Math.max(found.before.length, found.after.length)
    const compared: DocumentScene = {
      ...later,
      headline: 'The guard reads the original again and compares.',
      text: `It marks only what is different. ${HOW_OFTEN} ${WHY_THIS_PLAN}`,
      how: fingerprintNote(prints.saved, prints.original),
      guard: count === 0 ? 'New order' : count === 1 ? '1 sentence changed' : `${count} sentences changed`,
      guardState: 'alert',
      before: found.before,
      after: found.after,
      teamNote: NOTES.working,
    }
    const end: DocumentScene = {
      ...compared,
      ...checked,
      headline: 'The client sees both texts. The team gets a report.',
      text: 'The guard does not choose for the client. It shows both, so that a person can decide.',
      how: TEXT_NOTES.team,
      guardState: 'solved',
      report,
      result: 'Decides with both texts',
    }
    return [start, copied, later, compared, end]
  }

  if (pick(trace, 'gone').length > 0) {
    const looked: DocumentScene = {
      ...later,
      headline: 'The guard looks for the original, and it does not exist.',
      text: `The source says that it is not there. ${HOW_OFTEN} ${WHY_THIS_PLAN}`,
      how: TEXT_NOTES.gone,
      guard: 'No longer online',
      guardState: 'alert',
      teamNote: NOTES.working,
    }
    const end: DocumentScene = {
      ...looked,
      ...checked,
      headline: `The client knows that the ${kind} is gone. The team gets a report.`,
      text: 'The copy stays as proof of what was said, but not as if it were still online.',
      how: TEXT_NOTES.team,
      guardState: 'solved',
      report,
      result: `Knows that the ${kind} is gone`,
    }
    return [start, copied, later, looked, end]
  }

  const sure = state === 'complete'
  const end: DocumentScene = {
    ...later,
    ...checked,
    headline: sure
      ? 'The guard compares, and nothing has changed.'
      : 'The source does not answer, so the guard cannot be sure.',
    text: sure ? 'The guard stays silent when all is well.' : 'It says so, and it does not call the text deleted without proof.',
    how: prints ? fingerprintNote(prints.saved, prints.original) : TEXT_NOTES.noAnswer,
    guard: sure ? 'No changes' : 'Not sure',
    guardState: sure ? 'solved' : 'alert',
    report,
    teamNote: NOTES.healthy,
  }
  return [start, copied, later, end]
}

// The third scene: what the client still believes. It is the last one when the guard is off.
function whatHappensLater(
  kind: Document['kind'],
  original: Document | null,
  same: boolean,
  guarded: boolean,
  change: Change | null,
) {
  if (same) return { headline: 'Time passes, and the original stays the same.', text: 'The copy in PIOS is still right.' }
  if (!guarded) {
    return {
      headline: original
        ? 'Without the guard, the client decides with the old text.'
        : `Without the guard, the client trusts a ${kind} that is gone.`,
      text: change
        ? `The owners changed the original source, and now it says ${change.newWords}. PIOS still says ${change.oldWords}, and nobody knows.`
        : NOBODY_KNOWS,
    }
  }
  return {
    headline: `The original ${original ? 'changes' : 'disappears'}, and nothing looks wrong in PIOS.`,
    text: 'No error appears. The client still sees the copy that was saved before.',
  }
}

// Finds one sentence in each text that the other does not have. Moving sentences around gives nothing to show.
function firstChange(saved: Document, original: Document): Change | null {
  const [old, now] = [sentencesOf(saved), sentencesOf(original)]
  const oldSentence = old.find((sentence) => !now.includes(sentence))
  const newSentence = now.find((sentence) => !old.includes(sentence))
  if (!oldSentence || !newSentence) return null
  const [oldWords, newWords] = wordsThatDiffer(oldSentence, newSentence)
  return oldWords && newWords ? { oldSentence, newSentence, oldWords, newWords } : null
}
