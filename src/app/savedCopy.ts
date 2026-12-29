// Gives the app its data: the saved copy of real public contracts, and the invented examples. It must not change them.
import data from '../../data/contracts.json'
import invented from '../../data/examples.json'
import inventedGazette from '../../data/gazette.json'
import type { Examples, SavedCopy } from '../engine/types'

/** The saved copy, with the source it came from. */
export const savedCopy = data as SavedCopy & Pick<typeof data, 'source'>

/** The invented article and post. */
export const examples: Examples = invented

/** An invented gazette, only for the drill. The guard reads it as text, as it reads the real one. */
export const gazette = JSON.stringify(inventedGazette)
