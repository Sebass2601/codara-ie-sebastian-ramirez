// The invented clients, as the screen names them.
import type { ClientId } from '../engine/types'

/** Each client's PIOS, and who the client is. */
export const CLIENT: Record<ClientId, { pios: string; who: string }> = {
  construction: { pios: 'PIOS of client A', who: 'A construction company' },
  software: { pios: 'PIOS of client B', who: 'A software company' },
}
