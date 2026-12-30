// The four questions of the guard, and a real case behind each one. Every number here must be in the source next to it.
import type { Fault, TraceStep } from '../engine/types'

export type Question = Extract<Fault, 'lose-pages' | 'swapped-dates' | 'changed-article' | 'deleted-post'>

/** The same reading twice: without the guard, and with it. */
export type Play = { without: TraceStep[]; guarded: TraceStep[] }

/** The stories of one client. A client has no story about something that it does not read. */
export type Plays = Partial<Record<Question, Play>>

/** How a square looks when something is wrong. Each failure has its own shape, so nobody needs the colour. */
export type Shape = 'missing' | 'wrong' | 'changed' | 'gone'

type Source = { source: string; url: string }

type Asked = {
  fault: Question
  ask: string
  shape: Shape
  /** The case of the opening. `squares` are on the screen, and `affected` go wrong. */
  field: Source & { headline: string; text: string; squares: number; affected: number; legend: string }
  /** The case next to the story. */
  happened: Source & { text: string }
}

const STUDY_OF_GENES = {
  source: 'PLOS Computational Biology, 2021',
  url: 'https://journals.plos.org/ploscompbiol/article?id=10.1371/journal.pcbi.1008984',
}
const STUDY_OF_NEWS = {
  source: 'Study of news changes, IEEE Security and Privacy 2024',
  url: 'https://par.nsf.gov/servlets/purl/10520067',
}
const STUDY_OF_PAGES = {
  source: 'Pew Research Center, 2024',
  url: 'https://www.pewresearch.org/data-labs/2024/05/17/when-online-content-disappears/',
}

/** The questions, in the order of the page. */
export const QUESTIONS: Asked[] = [
  {
    fault: 'lose-pages',
    ask: 'Is anything missing?',
    shape: 'missing',
    field: {
      headline: '127,450 requests dropped off hospital lists, and no alert went out.',
      text: 'England, 2026. They leave after 180 days without action. The data does not show how many had been dealt with.',
      squares: 32,
      affected: 32,
      legend: '1 square is about 4,000 requests',
      source: 'HSSIB, health safety investigators, October 2026',
      url: 'https://www.hssib.org.uk/patient-safety-investigations/electronic-patient-record-systems-electronic-referrals-for-ongoing-care/second-interim-report/',
    },
    happened: {
      text: 'In April 2026, Notion limited its lists to 10,000 results. It warns programs that reading page by page “can silently miss rows”.',
      source: 'Notion changelog',
      url: 'https://developers.notion.com/page/changelog',
    },
  },
  {
    fault: 'swapped-dates',
    ask: 'Does it match the source?',
    shape: 'wrong',
    field: {
      headline: '31 of every 100 AI answers had no source, or one that did not support them.',
      text: 'Questions about the news, 18 countries, 2025. The assistants were ChatGPT, Copilot, Gemini and Perplexity.',
      squares: 100,
      affected: 31,
      legend: '1 square is 1 answer, out of 100',
      source: 'EBU and BBC, October 2025',
      url: 'https://www.ebu.ch/Report/MIS-BBC/NI_AI_2025.pdf',
    },
    happened: {
      text: 'Spreadsheets took the names of genes for dates. 31 of every 100 papers with gene lists in Excel had wrong names.',
      ...STUDY_OF_GENES,
    },
  },
  {
    fault: 'changed-article',
    ask: 'Has it changed?',
    shape: 'changed',
    field: {
      headline: '584,000 new jobs in one year changed to 181,000.',
      text: 'United States, 2025. The count was corrected in February 2026. Anyone who saved the first number still has it.',
      squares: 100,
      affected: 69,
      legend: '1 square is 1 of every 100 jobs. 69 went away',
      source: 'U.S. Bureau of Labor Statistics, February 2026',
      url: 'https://fraser.stlouisfed.org/files/docs/releases/bls/bls_employnews_202601.pdf',
    },
    happened: {
      text: 'A study followed more than 600,000 news articles in the United States. 27 of every 100 changed after they were published.',
      ...STUDY_OF_NEWS,
    },
  },
  {
    fault: 'deleted-post',
    ask: 'Does it still exist?',
    shape: 'gone',
    field: {
      headline: '38 of every 100 web pages from 2013 can no longer be opened.',
      text: 'That is only ten years. Someone who saved the link, and not the text, may have nothing left.',
      squares: 100,
      affected: 38,
      legend: '1 square is 1 web page from 2013, out of 100',
      ...STUDY_OF_PAGES,
    },
    happened: {
      text: 'Ten years later, 38 of every 100 web pages from 2013 could no longer be opened.',
      ...STUDY_OF_PAGES,
    },
  },
]
