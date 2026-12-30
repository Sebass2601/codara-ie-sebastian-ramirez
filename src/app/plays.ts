// Runs every story once, without the guard and with it, before the page opens. It must use only the contracts of its client.
import { CLIENT } from '../components/client'
import type { Play, Plays } from '../components/questions'
import { run } from '../engine/run'
import type { Fault } from '../engine/types'
import { examples, savedCopy } from './savedCopy'

function play(fault: Fault): Play {
  const options = { copy: savedCopy, examples, client: CLIENT.id, fault }
  return { without: run({ ...options, guardOn: false }), guarded: run({ ...options, guardOn: true }) }
}

/** The contracts of the client, and no others, as its own PIOS would have them. */
export const contracts = savedCopy.contracts.filter(({ sector }) => sector === CLIENT.id)

/** The two runs of each question. */
export const plays: Plays = {
  'lose-pages': play('lose-pages'),
  'swapped-dates': play('swapped-dates'),
  'changed-article': play('changed-article'),
  'deleted-post': play('deleted-post'),
}
