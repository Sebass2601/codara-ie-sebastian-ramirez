// The words shared by the whole engine. It holds no logic.

export type ClientId = 'construction' | 'software'

/** What the breaker can do to a copy. Later steps add more. */
export type Fault = 'none' | 'lose-pages'

export type Contract = {
  id: string
  page: number
  sector: ClientId
  title: string
  body: string
  amountEur: number
  category: string
  updated: string
  deadline: string
  url: string
}

/** One page of a public list. `newest` is the time of its newest update, of any sector. */
export type ListPage = { page: number; newest: string; contracts: Contract[] }

/** Anything that publishes a list in pages, newest first. It answers null when there are no more pages. */
export type Source = { readPage(page: number): ListPage | null }

/** The parts of data/contracts.json that the engine needs. */
export type SavedCopy = {
  pages: { page: number; newest: string }[]
  bookmark: { updated: string }
  contracts: Contract[]
}

/** What a reader brought for one client, page by page. */
export type Reading = { page: number; contracts: Contract[] }[]
