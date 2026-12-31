// The words shared by the whole engine. It holds no logic.

/** Far more pages than the real list needs. It only protects the app from a source that repeats itself forever. */
export const MAX_PAGES = 100

export const CLIENTS = ['construction', 'software'] as const
export type ClientId = (typeof CLIENTS)[number]

/** What the breaker can do to a copy. */
export const FAULTS = [
  'none',
  'lose-pages',
  'empty-answer',
  'repeated-page',
  'swapped-dates',
  'changed-article',
  'deleted-post',
] as const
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

/** The facts of a contract that a client reads before deciding. */
export const FACTS = ['title', 'body', 'amountEur', 'deadline'] as const
export type Fact = (typeof FACTS)[number]

/** One contract as the client sees it on the screen. */
export type ShownContract = Pick<Contract, 'id' | Fact>

/** One fact that is not the same on the screen and in the source. */
export type Difference = { id: string; fact: Fact; source: string | number; shown: string | number }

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

/** One saved text: a news article or a post. */
export type Document = {
  kind: 'article' | 'post'
  /** The topic it belongs to, as a client would say it. */
  topic: string
  heading: string
  text: string
  label: string
}

/** Anything that publishes texts. It answers null when the text does not exist, and fails when it cannot answer. */
export type DocumentSource = { open(kind: Document['kind']): Document | null }

/** The invented article, in two versions, and the invented post. */
export type Examples = {
  label: string
  article: { title: string; before: string; after: string }
  post: { author: string; text: string }
}

/** What a reader brought for one client, page by page. */
export type Reading = { page: number; contracts: Contract[] }[]

export type Certainty = 'confirmed' | 'suspected'

/** How far a client can trust one topic. */
export type TopicState =
  | 'updating'
  | 'complete'
  | 'incomplete'
  | 'being checked'
  | 'corrected'
  | 'the original changed'
  | 'no longer online'

/** From when a mistake counts as a pattern. Two equal mistakes can still be chance. With three, the team should look for one cause. */
export const PATTERN_FROM = 3

/** The record of one reading. It holds counts, never what a client saved. */
export type Audit = {
  /** Only what was published after the bookmark, and until the reading began, is judged. */
  window: { after: string; upTo: string }
  /** Null when the list could not be read back to the bookmark, because then nobody knows. */
  published: number | null
  arrived: number
  recovered: number
  repeated: number
  /** From 0 to 1, before and after the recovery. */
  completeness: { before: number; after: number } | null
  /** Open: the reading can feed the alerts that count, and the bookmark can move. */
  gate: 'open' | 'closed'
}

/** What the Codara team receives. It holds counts and pages, never what a client saved. */
export type TeamReport = {
  problem: string
  certainty: Certainty
  suggestion: string
  /** Only when the source changed, and not PIOS: there is nothing to correct in the code. */
  note?: true
  /** Only when the screen was compared with the source: what the mistakes have in common. */
  pattern?: string
  /** Only for lists. */
  missing?: number
  recovered?: number
  audit?: Audit
}

/** One thing that happened. A trace is an ordered list of these, and the screen only plays it. */
export type TraceStep =
  | { kind: 'published'; ids: string[] }
  | { kind: 'read'; page: number; ids: string[] }
  | { kind: 'stopped'; page: number }
  | { kind: 'compared'; published: number; saved: number; missing: string[] }
  | { kind: 'recovered'; page: number; ids: string[] }
  | { kind: 'held'; ids: string[] }
  | { kind: 'audited'; audit: Audit }
  | { kind: 'shown'; contracts: ShownContract[] }
  | { kind: 'differs'; checked: number; differences: Difference[] }
  | { kind: 'pattern'; fact: Fact; how: string; ids: string[] }
  | { kind: 'corrected'; ids: string[] }
  | { kind: 'visited'; saved: Document; original: Document | null }
  | { kind: 'fingerprinted'; saved: string; original: string }
  | { kind: 'changed'; before: string[]; after: string[] }
  | { kind: 'gone' }
  | { kind: 'marked'; topic: string; state: TopicState }
  | { kind: 'reported'; report: TeamReport }
