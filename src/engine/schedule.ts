// Decides when the guard goes back to a saved text. It must not visit anything: this demo has no timer.

const FIRST_WAIT_HOURS = 1
const VISITS = 11

/** The hours after saving a text when the guard looks at it again. Each wait is twice the one before. */
export const PLAN = Array.from({ length: VISITS }, (_, visit) => FIRST_WAIT_HOURS * (2 ** (visit + 1) - 1))

/** The day of the last visit of the plan. */
export const LAST_DAY = Math.floor(PLAN.at(-1)! / 24)

type Text = {
  /** How long ago it was saved. */
  ageHours: number
  /** How many moments of the plan are already covered. */
  visits: number
  /** An alert is about to use it. */
  aboutToBeUsed?: boolean
}

/** Says if the guard must go back to a text now. */
export const mustVisit = ({ ageHours, visits, aboutToBeUsed = false }: Text) =>
  // The plan ends, but an alert can use an old text at any time. That is when a change matters most.
  aboutToBeUsed || PLAN.filter((hour) => hour <= ageHours).length > visits

type Work = { day: number; textsPerDay: number; how: 'plan' | 'daily' }

/** How many visits the guard makes on one day, if the same number of new texts arrives every day. */
export function visitsOnDay({ day, textsPerDay, how }: Work) {
  // A text saved today is on its day 0, and the oldest one on its day `day - 1`.
  if (how === 'plan') return textsPerDay * PLAN.filter((hour) => hour < day * 24).length
  // The simple way: every hour on the first day, and then once a day forever.
  return textsPerDay * (24 + (day - 1))
}
