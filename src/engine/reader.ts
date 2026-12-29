// Reads a public list page by page, as a client's PIOS would. It must not check whether something is missing.
import type { ClientId, Reading, SavedCopy, Source } from './types'

// Far more than the real list needs. It only protects the app from a source that repeats itself forever.
const MAX_PAGES = 100

/** Turns a saved copy into a list that can be read one page at a time. */
export function openList(copy: SavedCopy): Source {
  return {
    readPage(number) {
      const found = copy.pages.find(({ page }) => page === number)
      if (!found) return null
      return { ...found, contracts: copy.contracts.filter(({ page }) => page === number) }
    },
  }
}

/** Brings one client's contracts that are newer than the bookmark, from the newest page to the oldest. */
export function readNew(source: Source, bookmark: string, client: ClientId): Reading {
  const reading: Reading = []

  for (let number = 1; ; number++) {
    // An error is better than a partial list that looks complete.
    if (number > MAX_PAGES) throw new Error(`The list did not end after ${MAX_PAGES} pages`)

    const page = source.readPage(number)
    // The reader trusts the source. If it says that there is no more, the reading ends without an error.
    if (!page) break
    // Stop at the bookmark: everything older was saved in an earlier reading.
    if (page.newest <= bookmark) break

    // One page can hold both new and old updates, so each contract is checked too.
    const contracts = page.contracts.filter(({ sector, updated }) => sector === client && updated > bookmark)
    reading.push({ page: number, contracts })
  }

  return reading
}
