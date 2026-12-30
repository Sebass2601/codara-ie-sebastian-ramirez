// Calculates what a gap does to an alert that counts how many items arrived. It is an example, and not the real Intelligence Engine.

/** The figures that Codara shows on its public page of PIOS: 64 news items in 7 days, when 16 are usual. */
export const PIOS_EXAMPLE = { published: 64, usual: 16, url: 'https://www.codarasolutions.com/pios' }

/** Our assumption, because the real limit is not public: an alert goes out from twice the usual number. */
export const ALERT_FROM = 2

type Input = {
  published: number
  usual: number
  /** From 0 to 1. */
  completeness: number
  /** If the engine knows the completeness, because a guard has measured it. */
  audited: boolean
}

export type Signal = { arrived: number; times: number; verdict: 'alert' | 'quiet' | 'cannot say' }

/** What an alert would conclude with the items that arrived. */
export function readSignal({ published, usual, completeness, audited }: Input): Signal {
  const arrived = Math.round(published * completeness)
  const times = arrived / usual
  // Items that arrived are proof, even with a gap. The rest could only make the number larger.
  if (times >= ALERT_FROM) return { arrived, times, verdict: 'alert' }
  // A low number is proof of nothing until the reading is complete.
  return { arrived, times, verdict: audited && completeness < 1 ? 'cannot say' : 'quiet' }
}
