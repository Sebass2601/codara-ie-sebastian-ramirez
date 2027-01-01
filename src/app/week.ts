// Gives the page a saved week of the real gazette, for when the live one does not answer. It must not change it.
import saved from '../../data/week.json'
import { dayFiles, runWeek, type DayFile, type Week } from '../engine/week'

/** An invented number: how many PIOSs read the gazette in this example. */
export const PIOSES = 2

/** The saved files of the week. */
export const weekFiles: DayFile[] = dayFiles(saved.days)

/** One week with the moment when it was read, in Madrid time. */
export type ReadWeek = { readAt: string; week: Week }

/** The saved week, already checked. */
export const savedWeek: ReadWeek = { readAt: saved.source.readAt, week: runWeek(weekFiles, PIOSES) }
