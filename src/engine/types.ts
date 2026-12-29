// The words shared by the whole engine. It holds no logic.

/** Far more pages than the real list needs. It only protects the app from a source that repeats itself forever. */
export const MAX_PAGES = 100

export const CLIENTS = ['construction', 'software'] as const
export type ClientId = (typeof CLIENTS)[number]

/** What the breaker can do to a copy. Later steps add more. */
export const FAULTS = ['none', 'lose-pages'] as const
export type Fault = (typeof FAULTS)[number]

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

export type Certainty = 'confirmed' | 'suspected'

/** How far a client can trust one topic. */
export type TopicState = 'updating' | 'complete' | 'incomplete'

/** What the Codara team receives. It holds counts and pages, never a client's contracts. */
export type TeamReport = {
  problem: string
  certainty: Certainty
  missing: number
  recovered: number
  suggestion: string
}

/** One thing that happened. A trace is an ordered list of these, and the screen only plays it. */
export type TraceStep =
  | { kind: 'published'; ids: string[] }
  | { kind: 'read'; page: number; ids: string[] }
  | { kind: 'stopped'; page: number }
  | { kind: 'compared'; published: number; saved: number; missing: string[] }
  | { kind: 'recovered'; page: number; ids: string[] }
  | { kind: 'marked'; topic: string; state: TopicState }
  | { kind: 'reported'; report: TeamReport }
