// Invented lists for the tests, so that the engine is never tested only with the real copy.
import type { ClientId, Contract, Examples, Reading, SavedCopy } from './types'

/** An invented contract. */
export function contract(id: string, page: number, updated: string, sector: ClientId = 'construction'): Contract {
  return { id, page, updated, sector, title: id, body: '', amountEur: 1, category: '', deadline: '2030-02-03T10:00', url: '' }
}

/** Four invented pages. The bookmark falls in the middle of page 3, and page 4 is all old. */
export const inventedCopy: SavedCopy = {
  bookmark: { updated: '2030-01-01T10:00' },
  pages: [
    { page: 1, newest: '2030-01-01T13:00' },
    { page: 2, newest: '2030-01-01T12:00' },
    { page: 3, newest: '2030-01-01T11:00' },
    { page: 4, newest: '2030-01-01T09:00' },
  ],
  contracts: [
    contract('a', 1, '2030-01-01T13:00'),
    contract('other client', 1, '2030-01-01T12:30', 'software'),
    contract('b', 3, '2030-01-01T10:30'),
    contract('saved before', 3, '2030-01-01T10:00'),
    contract('old', 4, '2030-01-01T09:00'),
  ],
}

/** The ids of every contract in a reading. */
export const idsOf = (reading: Reading) => reading.flatMap(({ contracts }) => contracts.map(({ id }) => id))

/** An invented article that changes in one sentence, and an invented post. */
export const inventedExamples: Examples = {
  label: 'invented example',
  article: { title: 'Title', before: 'One. Two.', after: 'One. Three.' },
  post: { author: 'Author', text: 'Four.' },
}
