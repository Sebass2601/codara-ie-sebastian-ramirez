// The invented clients, as the screen names them.
import type { ClientId } from '../engine/types'

type Client = { name: string; pios: string; who: string; goal: string }

/** Each client's PIOS, who the client is, and what it wants. */
export const CLIENT: Record<ClientId, Client> = {
  construction: {
    name: 'Client A',
    pios: 'PIOS of client A',
    who: 'A construction company',
    goal: 'Find public works that it can win, and send every offer in time.',
  },
  software: {
    name: 'Client B',
    pios: 'PIOS of client B',
    who: 'A software company',
    goal: 'Find public software projects, and send every offer in time.',
  },
}
