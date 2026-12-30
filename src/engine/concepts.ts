// The engineering concepts behind the guard, each one in plain words and with a public source. It holds no logic.

export type Concept = {
  name: string
  /** What it means, for a reader who has never heard of it. */
  means: string
  /** Where this project uses it. */
  here: string
  source: string
  url: string
}

const SRE_DATA = { source: 'Google, Site Reliability Engineering, chapter 26', url: 'https://sre.google/sre-book/data-integrity/' }

/** In the order of the pipeline, from the source to the team. */
export const CONCEPTS = {
  pagedFeed: {
    name: 'Paged feed',
    means: 'A long list, published in pages. Its standard warns that “paged feeds are lossy”.',
    here: 'The list of public contracts is one of them.',
    source: 'RFC 5005, section 3',
    url: 'https://www.rfc-editor.org/rfc/rfc5005.html#section-3',
  },
  watermark: {
    name: 'High watermark',
    means: 'A bookmark with the newest update already saved. The next reading starts from there.',
    here: 'It moves only when the gate opens. A gap can never stay behind it.',
    source: 'Microsoft, incremental copy',
    url: 'https://learn.microsoft.com/en-us/azure/data-factory/tutorial-incremental-copy-overview',
  },
  exitCode: {
    name: 'Exit code',
    means: 'The number a program leaves when it ends. Zero means that all went well.',
    here: 'A reader that stops too early also ends with zero, so no alarm goes off.',
    source: 'Codara Cloud, scheduled jobs',
    url: 'https://codaracloud.com/docs/guides/jobs',
  },
  endToEnd: {
    name: 'End-to-end check',
    means: 'Only the two ends can prove that everything arrived. The steps in the middle cannot.',
    here: 'The guard compares the source with what the client has, and ignores what the reader says.',
    source: 'Saltzer, Reed and Clark, 1984',
    url: 'https://web.mit.edu/Saltzer/www/publications/endtoend/endtoend.pdf',
  },
  outOfBand: {
    name: 'Out-of-band validation',
    means: 'A second program checks the data on its own, outside the one that brought it.',
    here: 'The guard walks the list with its own code. One mistake cannot fool both.',
    ...SRE_DATA,
  },
  reconciliation: {
    name: 'Reconciliation',
    means: 'Two lists that should be equal are compared, item by item, as a bank does with its accounts.',
    here: 'By the id of each contract, and then by each fact that the client sees.',
    source: 'Spotify, in The Site Reliability Workbook',
    url: 'https://sre.google/workbook/data-processing/',
  },
  backfill: {
    name: 'Idempotent backfill',
    means: 'Missing data is added later, and doing it twice leaves the same result as doing it once.',
    here: 'The guard asks only for the missing pages, and each contract is saved once.',
    source: 'PostgreSQL, INSERT ... ON CONFLICT',
    url: 'https://www.postgresql.org/docs/current/sql-insert.html#SQL-ON-CONFLICT',
  },
  completeness: {
    name: 'Completeness indicator',
    means: 'The share of what was published that really arrived. It says how far the data can be trusted.',
    here: 'Every audit measures it before and after the recovery.',
    source: 'Spotify, in The Site Reliability Workbook',
    url: 'https://sre.google/workbook/data-processing/',
  },
  gate: {
    name: 'Write, audit, publish',
    means: 'New data waits behind a gate, and nobody uses it until it passes a check.',
    here: 'A reading feeds the alerts that count only when its gate is open.',
    source: 'lakeFS, the pattern that Netflix presented in 2017',
    url: 'https://lakefs.io/blog/data-engineering-patterns-write-audit-publish/',
  },
  dataContract: {
    name: 'Data contract',
    means: 'What a source promises about its data: the fields, their format and their meaning.',
    here: 'Title, public body, amount and deadline must say what the source says.',
    source: 'Open Data Contract Standard',
    url: 'https://bitol-io.github.io/open-data-contract-standard/latest/',
  },
  dates: {
    name: 'Dates without doubt',
    means: 'A date is written from the year to the day, so that nobody can read it in two ways.',
    here: 'The rehearsal breaks this rule, to see if the guard notices.',
    source: 'RFC 3339',
    url: 'https://www.rfc-editor.org/rfc/rfc3339.html',
  },
  corruption: {
    name: 'Silent corruption',
    means: 'Data that is wrong and looks right. It spreads to everything that uses it.',
    here: 'A wrong deadline is still a real date, so no program complains.',
    ...SRE_DATA,
  },
  grouping: {
    name: 'Error grouping',
    means: 'Failures with the same shape are put together, so that a team sees one cause and not many errors.',
    here: 'From three equal mistakes, the report calls them a pattern.',
    source: 'Sentry, issue grouping',
    url: 'https://docs.sentry.io/concepts/data-management/event-grouping/',
  },
  postmortem: {
    name: 'Postmortem without blame',
    means: 'After a failure, a team writes what happened and what will prevent it, without looking for a guilty person.',
    here: 'The report says what failed. The drill proves that it cannot come back unseen.',
    source: 'Google, Site Reliability Engineering, chapter 15',
    url: 'https://sre.google/sre-book/postmortem-culture/',
  },
  versions: {
    name: 'Versions over time',
    means: 'The same address can show another text tomorrow. Each visit is one version, with its date.',
    here: 'PIOS says that it keeps what it reads with date and version. The guard compares them.',
    source: 'RFC 7089, Memento',
    url: 'https://www.rfc-editor.org/rfc/rfc7089.html',
  },
  provenance: {
    name: 'Provenance',
    means: 'Where a piece of data comes from, when it was taken, and what was done to it.',
    here: 'Each note keeps the page and the reading that brought it.',
    source: 'W3C, PROV',
    url: 'https://www.w3.org/TR/prov-overview/',
  },
  crawlBudget: {
    name: 'Crawl budget',
    means: 'Nobody can open every page all the time, so a program decides which ones to visit, and how often.',
    here: 'The wait doubles after each visit. An old text is checked again before an alert uses it.',
    source: 'Google, guide for large sites',
    url: 'https://developers.google.com/crawling/docs/crawl-budget',
  },
  conditional: {
    name: 'Conditional request',
    means: 'A program asks a website: “has this changed since my last visit?” The answer can be a short “no”.',
    here: 'It would make each new visit cheap in a real PIOS.',
    source: 'RFC 9110, section 13',
    url: 'https://www.rfc-editor.org/rfc/rfc9110.html#section-13',
  },
  stale: {
    name: 'Stale copy',
    means: 'A saved copy that nobody has compared with its original for too long.',
    here: 'Without the guard, the client decides with one and does not know.',
    source: 'RFC 9111, section 4.2',
    url: 'https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2',
  },
  hash: {
    name: 'SHA-256 fingerprint',
    means: 'A short code calculated from a text. If one letter changes, the code changes.',
    here: 'Two equal codes end the check. Two different ones start the search for the sentence.',
    source: 'NIST, FIPS 180-4',
    url: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
  },
  gone: {
    name: '404 and 410',
    means: 'The two answers of a website that has nothing to show. 410 says that it is gone for good.',
    here: 'Only a clear answer like these counts as deleted. Silence does not.',
    source: 'RFC 9110, section 15.5.11',
    url: 'https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.11',
  },
  retry: {
    name: 'Retry with backoff',
    means: 'If nobody answers, a program tries again, and waits longer each time.',
    here: 'Until there is an answer, the client reads “updating”, and never “gone”.',
    source: 'Amazon Builders’ Library',
    url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/',
  },
  tombstone: {
    name: 'Tombstone',
    means: 'A mark that says “this was here, and it was deleted”, instead of a hole.',
    here: 'The copy stays, marked as no longer online.',
    source: 'RFC 6721',
    url: 'https://www.rfc-editor.org/rfc/rfc6721.html',
  },
  lineage: {
    name: 'Data lineage',
    means: 'A map of what was made with each piece of data, to know what a change affects.',
    here: 'It would find the alerts that used the old text in a real PIOS.',
    source: 'OpenLineage',
    url: 'https://openlineage.io/docs/spec/facets/dataset-facets/data_quality_assertions/',
  },
  faultInjection: {
    name: 'Fault injection',
    means: 'A team breaks its own system on purpose, to see if its defences work before a real failure.',
    here: 'The drill and its campaign do it on saved copies.',
    source: 'Principles of Chaos Engineering',
    url: 'https://principlesofchaos.org/',
  },
  modelChecking: {
    name: 'Model checking',
    means: 'A program tries every possible order of events in a design, and looks for one that breaks a rule.',
    here: 'TLA+ checks the design of the guard. Codara does the same with Codara Studio.',
    source: 'TLA+, Leslie Lamport',
    url: 'https://lamport.azurewebsites.net/tla/tla.html',
  },
} satisfies Record<string, Concept>
