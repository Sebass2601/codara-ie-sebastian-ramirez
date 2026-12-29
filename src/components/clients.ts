// The invented clients, as the screen names them.
import type { ClientId } from '../engine/types'

/** Each client's PIOS, and who the client is. */
export const CLIENT: Record<ClientId, { name: string; pios: string; who: string }> = {
  construction: { name: 'Client A', pios: 'PIOS of client A', who: 'A construction company' },
  software: { name: 'Client B', pios: 'PIOS of client B', who: 'A software company' },
}
