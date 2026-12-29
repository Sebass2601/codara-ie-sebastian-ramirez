// The first run of each story, ready when the page opens. It must not mix the contracts of the two clients.
import { run } from '../engine/run'
import { CLIENTS, type ClientId, type Contract, type Fault } from '../engine/types'
import { examples, savedCopy } from './savedCopy'

const firstRun = (client: ClientId, fault: Fault) => run({ copy: savedCopy, examples, client, fault, guardOn: true })

/** The contracts of each client. Each one gets only its own, as each PIOS would. */
export const contracts = Object.fromEntries(
  CLIENTS.map((client) => [client, savedCopy.contracts.filter(({ sector }) => sector === client)]),
) as Record<ClientId, Contract[]>

/** One run of the contracts for each client, and one for the article and the post of client A. */
export const firstTraces = {
  construction: firstRun('construction', 'lose-pages'),
  software: firstRun('software', 'lose-pages'),
  'changed-article': firstRun('construction', 'changed-article'),
  'deleted-post': firstRun('construction', 'deleted-post'),
}
