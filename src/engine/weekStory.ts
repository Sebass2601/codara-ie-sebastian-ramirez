// Turns one week of reports into the scenes of the screen, in the voice of a member of the team. It must use only the numbers of the week.
import { CONCEPTS } from './concepts'
import { SHAPE_FILES } from './gazetteShapes'
import type { Note } from './howItWorks'
import { failedFormats, type Week } from './week'

/** What the panel draws in each scene. */
export type Show = 'ask' | 'read' | 'reports' | 'pattern' | 'cause' | 'first' | 'solved' | 'drill' | 'guard' | 'better'

export type WeekScene = { show: Show; headline: string; text: string; how: Omit<Note, 'stage'> }

const count = (number: number) => number.toLocaleString('en-GB')
const some = (number: number, one: string, many = `${one}s`) => `${count(number)} ${number === 1 ? one : many}`

/** The scenes: the reading, the reports, the pattern, the cause, the corrections, the two drills and the better PIOS. */
export function tellWeek(week: Week): WeekScene[] {
  const { reports, patterns, pioses, published, lost, lostOnce, lostAfter } = week
  const [main] = patterns
  const failed = SHAPE_FILES.filter(({ id }) => failedFormats(week).includes(id)).map(({ name }) => `"${name}"`)
  const scenes: WeekScene[] = [
    {
      show: 'ask',
      headline: 'One week at Codara.',
      text: 'The guard works in the PIOS of several clients. In a normal week I look for the failures that repeat, find their cause and build the solution, so that every client gets a better PIOS. First, the sources must arrive: press the PIOS reader.',
      how: {
        title: 'What the reader does',
        text: 'It asks the official gazette for the file of each day, takes the notices and delivers them to every PIOS that follows it.',
        concept: CONCEPTS.provenance,
        script: { file: 'src/app/gazette.ts', does: 'Asks for the last seven days, one file for each day.' },
      },
    },
    {
      show: 'read',
      headline: 'The reader ends, and no error appears.',
      text: `It delivered the week to ${some(pioses, 'PIOS', 'PIOSs')}, and each one says that it is up to date. Everything looks fine, because nobody has compared yet.`,
      how: {
        title: 'Why nothing looks wrong',
        text: 'A program knows what it saved, and not what it skipped. If it ends well, no alarm goes off.',
        concept: CONCEPTS.exitCode,
        script: { file: 'src/engine/gazetteReader.ts', does: 'Takes the notices from each file, and saves them.' },
      },
    },
    {
      show: 'reports',
      headline: 'The guards compare, and report.',
      text: `Each guard counts what the gazette published and what its PIOS saved: ${count(lost)} of ${count(published)} notices are not there. For each day with a loss, it sends a report to the Codara team, and to me.`,
      how: {
        title: 'How a report gets here',
        text: 'Each guard compares what the gazette published with what its PIOS saved. If something is lost, it writes a report, even when it could recover it.',
        concept: CONCEPTS.reconciliation,
        script: { file: 'src/engine/gazetteGuard.ts', does: 'Finds every notice in the file, whatever its shape.' },
      },
    },
    {
      show: 'pattern',
      headline: `${some(reports.length, 'report')}, ${patterns.length === 1 ? 'one failure' : some(patterns.length, 'failure')}.`,
      text: `The same failure arrives from ${some(main?.pioses ?? 0, 'PIOS', 'PIOSs')} on ${some(main?.days ?? 0, 'day')}: notices of the official gazette that were never saved. I see the failure, and never whose client it is.`,
      how: {
        title: 'How the reports become one',
        text: 'The program groups the reports that ask for the same solution. It counts the PIOSs that sent them, and has no name of any client.',
        concept: CONCEPTS.grouping,
        script: { file: 'src/engine/week.ts', does: 'Runs the week in each PIOS, and groups the reports.' },
      },
    },
    {
      show: 'cause',
      headline: 'The cause is a part that comes alone.',
      text: 'When we identify the problem, we find its cause: the gazette sends several notices as a list, but a single one comes alone. The reader understands only lists, so it skips the rest, and no error appears.',
      how: {
        title: 'Why nobody saw it',
        text: 'The reader ends well, and most notices are there. The loss is only visible next to the original.',
        concept: CONCEPTS.dataContract,
        script: { file: 'src/engine/gazetteReader.ts', does: 'The reader, with the mistake and with its correction.' },
      },
    },
    {
      show: 'first',
      headline: 'My first correction is not enough.',
      text: `I correct the line and test it inside Codara, with a copy of the same week. It saves ${count(lost - lostOnce)} of the ${count(lost)}, but ${count(lostOnce)} are still lost. Without the guard, I would think that I had finished.`,
      how: {
        title: 'Where I test it',
        text: 'In a test PIOS inside Codara, with a copy of the week. The guard counts again there. No client gets the correction until nothing is missing.',
        concept: CONCEPTS.endToEnd,
        script: { file: 'src/engine/week.ts', does: 'Checks the same week after each correction.' },
      },
    },
    {
      show: 'solved',
      headline: lostAfter === 0 ? 'Now every notice arrives.' : 'Some notices are still lost.',
      text: `${lostOnce > 0 ? 'A department that comes alone keeps its notices one level deeper. I correct that too, and' : 'I correct the line, and'} test it inside Codara with the same copy. It has ${count(published)} notices. ${lostAfter === 0 ? 'Nothing is lost.' : `${count(lostAfter)} are still lost.`}`,
      how: {
        title: 'How I know that it works',
        text: 'The guard reads the original with its own code, and compares the two results notice by notice.',
        concept: CONCEPTS.outOfBand,
        script: { file: 'src/engine/week.test.ts', does: 'Repeats the week, and expects that nothing is lost.' },
      },
    },
    {
      show: 'drill',
      headline: 'The failure becomes a drill.',
      text: 'Before the corrected reader goes to any client, the drill gives it every format that failed before, on saved copies inside Codara. If one notice is missing, the new version must not go out. Run it. The guard has its own drill, in the next step.',
      how: {
        title: 'Why the reader goes first',
        text: 'A correction changes the reader. The guard has its own code, so a bad correction breaks the reader, and the guard would still pass.',
        concept: CONCEPTS.regressionTest,
        script: { file: 'src/engine/drill.ts', does: 'Gives each saved file to the reader, and compares the result with the original.' },
      },
    },
    {
      show: 'guard',
      headline: 'Who checks the guard?',
      text: 'The guard tells me if my correction works. Before I believe it, I check that the guard works too. This drill breaks a saved copy on purpose, and the guard must notice. Run it.',
      how: {
        title: 'Why the test is fair',
        text: 'Nobody tells the guard what was broken, so it passes only if it really finds it.',
        concept: CONCEPTS.faultInjection,
        script: { file: 'src/engine/breaker.ts', does: 'Breaks the saved copy. The guard never uses this file.' },
      },
    },
    {
      show: 'better',
      headline: 'Every client gets a better PIOS.',
      text: 'Only now, the corrected reader goes to every client. The formats that failed are now part of the drill, and so is a real week, so the failure cannot come back in silence. We look for gaps all the time, and not only when a client complains.',
      how: {
        title: 'How it stays solved',
        text: 'Before each new version goes out, the drill gives the reader the same formats again. If one notice is missing, that version must not go out.',
        concept: CONCEPTS.postmortem,
        script: { file: 'src/engine/drill.ts', does: `Repeats this failure as ${failed.join(' and ')}.` },
      },
    },
  ]
  // In some weeks no department comes alone, and the first correction is enough.
  return scenes.filter(({ show }) => show !== 'first' || lostOnce > 0)
}
