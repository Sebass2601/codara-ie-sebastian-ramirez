// Gives the app its data: the saved copy of real public contracts, and the invented examples. It must not change them.
import data from '../../data/contracts.json'
import invented from '../../data/examples.json'
import type { Examples, SavedCopy } from '../engine/types'

/** The saved copy, with the source it came from. */
export const savedCopy = data as SavedCopy & Pick<typeof data, 'source'>

/** The invented article and post. */
export const examples: Examples = invented
