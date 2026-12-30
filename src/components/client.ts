// The invented client of the page. It must always be shown as an invented example.
import type { ClientId } from '../engine/types'

/** Who the client is, what it wants, and how the screen names its PIOS. */
export const CLIENT = {
  id: 'construction' satisfies ClientId,
  pios: 'PIOS of the client',
  who: 'A construction company',
  goal: 'find public works that it can win, and send every offer in time',
} as const
