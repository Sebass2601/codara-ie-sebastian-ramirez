// Runs every story once, without the guard and with it, before the page opens. It must not mix the contracts of the two clients.
import type { Play, Plays } from '../components/questions'
import { run } from '../engine/run'
import { CLIENTS, type ClientId, type Contract, type Fault } from '../engine/types'
import { examples, savedCopy } from './savedCopy'

function play(client: ClientId, fault: Fault): Play {
  const options = { copy: savedCopy, examples, client, fault }
  return { without: run({ ...options, guardOn: false }), guarded: run({ ...options, guardOn: true }) }
}

/** The contracts of each client. Each one gets only its own, as each PIOS would. */
export const contracts = Object.fromEntries(
  CLIENTS.map((client) => [client, savedCopy.contracts.filter(({ sector }) => sector === client)]),
) as Record<ClientId, Contract[]>

/** The runs of each client. The article and the post belong only to client A. */
export const plays: Record<ClientId, Plays> = {
  construction: {
    'lose-pages': play('construction', 'lose-pages'),
    'swapped-dates': play('construction', 'swapped-dates'),
    'changed-article': play('construction', 'changed-article'),
    'deleted-post': play('construction', 'deleted-post'),
  },
  software: {
    'lose-pages': play('software', 'lose-pages'),
    'swapped-dates': play('software', 'swapped-dates'),
  },
}
