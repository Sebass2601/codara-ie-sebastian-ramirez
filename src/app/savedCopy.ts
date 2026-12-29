// Gives the app its data: the saved copy of real public contracts. It must not change it.
import data from '../../data/contracts.json'
import type { SavedCopy } from '../engine/types'

/** The saved copy, with the source it came from. */
export const savedCopy = data as SavedCopy & Pick<typeof data, 'source'>
