// Damages what the reader receives, only for the demo and the drill. It must never change the original.
import type { DocumentSource, Fact, Fault, ListPage, ShownContract, Source } from './types'

/** Wraps a list, so that whoever reads it gets the chosen fault. */
export function breakSource(source: Source, fault: Fault): Source {
  // Losing pages looks like a short list: page 1 arrives, and then "there is no more".
  if (fault === 'lose-pages') return { readPage: (number) => (number === 1 ? source.readPage(1) : null) }

  if (fault === 'empty-answer') {
    return {
      readPage(number) {
        const page = number === 1 ? source.readPage(1) : null
        return page && { ...page, contracts: [] }
      },
    }
  }

  // Page 1 comes again as page 2, and the others move one place.
  if (fault === 'repeated-page') return { readPage: (number) => source.readPage(Math.max(1, number - 1)) }

  return source
}

// Changes what is inside each page, and leaves the pages in their place.
const changePages = (source: Source, change: (page: ListPage) => ListPage): Source => ({
  readPage(number) {
    const page = source.readPage(number)
    return page && change(page)
  },
})

/** Hides some contracts. The pages arrive, so nothing looks wrong. */
export const loseContracts = (source: Source, ids: string[]) =>
  changePages(source, (page) => ({ ...page, contracts: page.contracts.filter(({ id }) => !ids.includes(id)) }))

/** Some pages arrive empty, wherever they are in the list. */
export const losePages = (source: Source, pages: number[]) =>
  changePages(source, (page) => (pages.includes(page.page) ? { ...page, contracts: [] } : page))

/** Sends one contract twice. */
export const repeatContract = (source: Source, id: string) =>
  changePages(source, (page) => ({ ...page, contracts: page.contracts.flatMap((one) => (one.id === id ? [one, one] : [one])) }))

/** The list as it was at an earlier moment, before the source published the rest. This is not a fault. */
export const publishLater = (source: Source, moment: string) =>
  changePages(source, (page) => ({ ...page, contracts: page.contracts.filter(({ updated }) => updated <= moment) }))

/** Changes one fact of one contract on the screen of the client. */
export const changeFact = <Shown extends ShownContract>(contracts: Shown[], id: string, fact: Fact): Shown[] =>
  contracts.map((one) => (one.id === id ? { ...one, [fact]: fact === 'amountEur' ? one.amountEur + 1 : `${one[fact]}?` } : one))

/** Imitates a program that reads 11/02 as 2 November. It damages only what the client sees. */
export function breakScreen<Shown extends ShownContract>(contracts: Shown[], fault: Fault): Shown[] {
  if (fault !== 'swapped-dates') return contracts
  return contracts.map((contract) => ({ ...contract, deadline: swapDayAndMonth(contract.deadline) }))
}

function swapDayAndMonth(date: string) {
  const [, year, month, day, hour] = date.match(/^(\d{4})-(\d\d)-(\d\d)(.*)$/) ?? []
  // There is no month 13, so a program would notice it. Only the days from 1 to 12 go wrong in silence.
  return Number(day) <= 12 ? `${year}-${day}-${month}${hour}` : date
}

/** Imitates an original that changes, or disappears, after somebody saved it. */
export function breakDocument(source: DocumentSource, fault: Fault, newText: string): DocumentSource {
  return {
    open(kind) {
      const document = source.open(kind)
      if (fault === 'deleted-post' && kind === 'post') return null
      if (fault === 'changed-article' && kind === 'article' && document) return { ...document, text: newText }
      return document
    },
  }
}

/** Damages the text of a gazette as the real one does: a part with a single element arrives alone, not in a list. */
export function breakGazette(text: string): string {
  const parts = ['departamento', 'epigrafe', 'item']
  return JSON.stringify(
    JSON.parse(text, (name, value) => (parts.includes(name) && Array.isArray(value) && value.length === 1 ? value[0] : value)),
  )
}
