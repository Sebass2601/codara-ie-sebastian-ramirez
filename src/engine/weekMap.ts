// Says what each stop of the map shows in each scene of the week, and what travels between them. It must use only the numbers of the week.
import type { Week } from './week'
import type { Show } from './weekStory'

/** Some squares that go from one stop to another. Trips with the same turn leave together. */
export type Trip = { from: string; to: string; squares: number; turn: number }

/** The state of each stop, the trips between them, and what one square means. */
export type WeekMap = {
  gazette: string
  reader: string
  pios: string
  team: string
  trips: Trip[]
  oneSquare: string
  /** True when all happens inside Codara, with a copy and a test PIOS. The PIOS of a client is not in the map. */
  inTest: boolean
}

const count = (number: number) => number.toLocaleString('en-GB')

/** The turn in which a stop has received everything. Zero means that nothing travels to it. */
export const arrivesAt = (stop: string, trips: Trip[]) =>
  Math.max(0, ...trips.filter(({ to }) => to === stop).map(({ turn }) => turn + 1))

/** The map of one scene. A correction is tested inside Codara before any client receives it. */
export const mapOf = (show: Show, week: Week): WeekMap => ({ ...stopsOf(show, week), inTest: show === 'first' || show === 'solved' })

function stopsOf(show: Show, week: Week): Omit<WeekMap, 'inTest'> {
  const { days, published, lost, lostOnce, lostAfter, reports } = week
  const issues = days.filter((day) => day.published !== null).length
  const pioses = Array.from({ length: week.pioses }, (_, index) => `pios-${index + 1}`)
  const fromEach = (squares: (index: number) => number): Trip[] =>
    pioses.map((from, index) => ({ from, to: 'team', squares: squares(index), turn: 0 }))
  const toEach = (from: string, squares: number, turn: number): Trip[] => pioses.map((to) => ({ from, to, squares, turn }))
  // The reader asks for each day, receives each issue and delivers it to every PIOS.
  const reading: Trip[] = [
    { from: 'reader', to: 'gazette', squares: days.length, turn: 0 },
    { from: 'gazette', to: 'reader', squares: issues, turn: 1 },
    ...toEach('reader', issues, 2),
  ]
  // The files are already here, so nobody asks the gazette again.
  const testing: Trip[] = [
    { from: 'gazette', to: 'reader', squares: issues, turn: 0 },
    { from: 'reader', to: 'test', squares: issues, turn: 1 },
  ]
  const copy = `The same ${issues} issues`
  const testSquare = 'One moving square is one day of the copy. No client is touched.'
  const oneIssue = 'One moving square is one day of the gazette.'
  const gazette = `${issues} issues in ${days.length} days`
  const missing = `Guard: ${count(lost)} missing`
  const received = `${reports.length} ${reports.length === 1 ? 'report' : 'reports'}`

  switch (show) {
    case 'ask':
    // The two drills have no map, because they never touch a PIOS.
    case 'drill':
    case 'guard':
      return { gazette: 'The last seven days', reader: 'Press to read', pios: 'Waiting', team: 'No report', trips: [], oneSquare: '' }
    case 'read':
      return { gazette, reader: 'Finished, no error', pios: `${count(published - lost)} saved`, team: 'No report', trips: reading, oneSquare: oneIssue }
    case 'reports':
      return {
        gazette,
        reader: 'Finished, no error',
        pios: missing,
        team: received,
        trips: fromEach((index) => reports.filter(({ pios }) => pios === index + 1).length),
        oneSquare: 'One moving square is one report.',
      }
    case 'pattern':
      return { gazette, reader: 'Finished, no error', pios: missing, team: 'Looks for what repeats', trips: [], oneSquare: '' }
    case 'cause':
      return {
        gazette,
        reader: 'Skips what comes alone',
        pios: missing,
        team: 'Finds the cause',
        trips: [{ from: 'team', to: 'reader', squares: 1, turn: 0 }],
        oneSquare: 'The team goes back to where the failure begins.',
      }
    case 'first':
      return { gazette: copy, reader: 'First correction', pios: `Guard: ${count(lostOnce)} still missing`, team: 'Not solved yet', trips: testing, oneSquare: testSquare }
    case 'solved':
      return {
        gazette: copy,
        reader: lostOnce > 0 ? 'Second correction' : 'Corrected',
        pios: lostAfter === 0 ? `Complete: ${count(published)}` : `${count(lostAfter)} still missing`,
        team: lostAfter === 0 ? 'Solved' : 'Not solved yet',
        trips: testing,
        oneSquare: testSquare,
      }
    case 'better':
      return {
        gazette: 'A new week begins',
        reader: 'Corrected',
        pios: 'Has the better reader',
        team: 'Shares the solution',
        trips: toEach('team', 1, 0),
        oneSquare: 'Each moving square is the corrected reader.',
      }
  }
}
