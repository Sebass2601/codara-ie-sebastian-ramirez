// Runs one week of the gazette through the PIOSs that read it, and groups their reports. It must not know which clients they are.
import { checkGazette, type Notice } from './gazetteGuard'
import { readGazette, readGazetteCorrected, readGazetteOnceCorrected } from './gazetteReader'
import type { ShapeId } from './gazetteShapes'

/** The file of one day. Null means that the gazette says that there is no issue. */
export type DayFile = { date: string; text: string | null }

/** The saved files of several days, as text, because the guard reads the text of the original. */
export const dayFiles = (days: { date: string; file: unknown }[]): DayFile[] =>
  days.map(({ date, file }) => ({ date, text: file === null ? null : JSON.stringify(file) }))

/** What was lost on one day: with the mistake, after the first correction and after the second. */
export type WeekDay = { date: string; published: number | null; lost: number; lostOnce: number; lostAfter: number }

/** What the team receives. It has a number for the PIOS, and never the name of its client. */
export type WeekReport = { date: string; pios: number; lost: number; published: number; solution: string }

/** Reports that ask for the same solution. */
export type WeekPattern = { solution: string; reports: number; pioses: number; days: number }

export type Week = {
  days: WeekDay[]
  pioses: number
  published: number
  lost: number
  lostOnce: number
  lostAfter: number
  reports: WeekReport[]
  patterns: WeekPattern[]
  examples: Notice[]
}

// Other sections name people, such as someone who retires. General laws do not.
const GENERAL_LAWS = '1'

/** Reads the same week in every PIOS, first with the mistake and then with the corrected reader. */
export function runWeek(files: DayFile[], pioses: number): Week {
  const reports: WeekReport[] = []
  const lostLaws: Notice[] = []

  const days = files.map(({ date, text }): WeekDay => {
    if (text === null) return { date, published: null, lost: 0, lostOnce: 0, lostAfter: 0 }
    const checks = Array.from({ length: pioses }, () => checkGazette({ text, saved: readGazette(text) }))
    checks.forEach(({ published, recovered, report }, index) => {
      if (report) reports.push({ date, pios: index + 1, lost: recovered, published, solution: report.suggestion })
    })
    const [{ published, recovered, sections }] = checks
    lostLaws.push(...sections.filter(({ code }) => code === GENERAL_LAWS).flatMap(({ missing }) => missing))
    // The same guard checks each correction. It does not know that something changed.
    const lostBy = (read: (text: string) => string[]) => checkGazette({ text, saved: read(text) }).recovered
    return { date, published, lost: recovered, lostOnce: lostBy(readGazetteOnceCorrected), lostAfter: lostBy(readGazetteCorrected) }
  })

  const total = (count: (day: WeekDay) => number) => days.reduce((sum, day) => sum + count(day), 0)
  return {
    days,
    pioses,
    published: total(({ published }) => published ?? 0),
    lost: total(({ lost }) => lost),
    lostOnce: total(({ lostOnce }) => lostOnce),
    lostAfter: total(({ lostAfter }) => lostAfter),
    reports,
    patterns: patternsIn(reports),
    // The shortest titles are the easiest to read.
    examples: lostLaws.sort((a, b) => a.title.length - b.title.length).slice(0, 3),
  }
}

/** The formats that lost notices in this week. Each correction solves one of them. */
export function failedFormats({ lost, lostOnce }: Week): ShapeId[] {
  const failed: ShapeId[] = []
  if (lost > lostOnce) failed.push('notice-alone')
  if (lostOnce > 0) failed.push('department-alone')
  return failed
}

function patternsIn(reports: WeekReport[]): WeekPattern[] {
  return [...Map.groupBy(reports, ({ solution }) => solution)]
    .map(([solution, same]) => ({
      solution,
      reports: same.length,
      pioses: new Set(same.map(({ pios }) => pios)).size,
      days: new Set(same.map(({ date }) => date)).size,
    }))
    .sort((a, b) => b.reports - a.reports)
}
