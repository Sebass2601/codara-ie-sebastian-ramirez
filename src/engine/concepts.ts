// The engineering concepts behind the guard, each one with its public source. It holds no logic.

export type Concept = {
  name: string
  source: string
  url: string
}

const SRE_DATA = { source: 'Google, Site Reliability Engineering, chapter 26', url: 'https://sre.google/sre-book/data-integrity/' }

/** In the order of the pipeline, from the source to the team. */
export const CONCEPTS = {
  pagedFeed: {
    name: 'Paged feed',
    source: 'RFC 5005, section 3',
    url: 'https://www.rfc-editor.org/rfc/rfc5005.html#section-3',
  },
  watermark: {
    name: 'High watermark',
    source: 'Microsoft, incremental copy',
    url: 'https://learn.microsoft.com/en-us/azure/data-factory/tutorial-incremental-copy-overview',
  },
  exitCode: {
    name: 'Exit code',
    source: 'Codara Cloud, scheduled jobs',
    url: 'https://codaracloud.com/docs/guides/jobs',
  },
  endToEnd: {
    name: 'End-to-end check',
    source: 'Saltzer, Reed and Clark, 1984',
    url: 'https://web.mit.edu/Saltzer/www/publications/endtoend/endtoend.pdf',
  },
  outOfBand: {
    name: 'Out-of-band validation',
    ...SRE_DATA,
  },
  reconciliation: {
    name: 'Reconciliation',
    source: 'Spotify, in The Site Reliability Workbook',
    url: 'https://sre.google/workbook/data-processing/',
  },
  backfill: {
    name: 'Idempotent backfill',
    source: 'PostgreSQL, INSERT ... ON CONFLICT',
    url: 'https://www.postgresql.org/docs/current/sql-insert.html#SQL-ON-CONFLICT',
  },
  completeness: {
    name: 'Completeness indicator',
    source: 'Spotify, in The Site Reliability Workbook',
    url: 'https://sre.google/workbook/data-processing/',
  },
  gate: {
    name: 'Write, audit, publish',
    source: 'lakeFS, the pattern that Netflix presented in 2017',
    url: 'https://lakefs.io/blog/data-engineering-patterns-write-audit-publish/',
  },
  dataContract: {
    name: 'Data contract',
    source: 'Open Data Contract Standard',
    url: 'https://bitol-io.github.io/open-data-contract-standard/latest/',
  },
  dates: {
    name: 'Dates without doubt',
    source: 'RFC 3339',
    url: 'https://www.rfc-editor.org/rfc/rfc3339.html',
  },
  corruption: {
    name: 'Silent corruption',
    ...SRE_DATA,
  },
  grouping: {
    name: 'Error grouping',
    source: 'Sentry, issue grouping',
    url: 'https://docs.sentry.io/concepts/data-management/event-grouping/',
  },
  postmortem: {
    name: 'Postmortem without blame',
    source: 'Google, Site Reliability Engineering, chapter 15',
    url: 'https://sre.google/sre-book/postmortem-culture/',
  },
  versions: {
    name: 'Versions over time',
    source: 'RFC 7089, Memento',
    url: 'https://www.rfc-editor.org/rfc/rfc7089.html',
  },
  provenance: {
    name: 'Provenance',
    source: 'W3C, PROV',
    url: 'https://www.w3.org/TR/prov-overview/',
  },
  crawlBudget: {
    name: 'Crawl budget',
    source: 'Google, guide for large sites',
    url: 'https://developers.google.com/crawling/docs/crawl-budget',
  },
  stale: {
    name: 'Stale copy',
    source: 'RFC 9111, section 4.2',
    url: 'https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2',
  },
  hash: {
    name: 'SHA-256 fingerprint',
    source: 'NIST, FIPS 180-4',
    url: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
  },
  gone: {
    name: '404 and 410',
    source: 'RFC 9110, section 15.5.11',
    url: 'https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.11',
  },
  retry: {
    name: 'Retry with backoff',
    source: 'Amazon Builders’ Library',
    url: 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/',
  },
  tombstone: {
    name: 'Tombstone',
    source: 'RFC 6721',
    url: 'https://www.rfc-editor.org/rfc/rfc6721.html',
  },
  lineage: {
    name: 'Data lineage',
    source: 'OpenLineage',
    url: 'https://openlineage.io/docs/spec/facets/dataset-facets/data_quality_assertions/',
  },
  faultInjection: {
    name: 'Fault injection',
    source: 'Principles of Chaos Engineering',
    url: 'https://principlesofchaos.org/',
  },
  regressionTest: {
    name: 'Regression test',
    source: 'SQLite, How SQLite Is Tested, section 5',
    url: 'https://www.sqlite.org/testing.html#regression_testing',
  },
} satisfies Record<string, Concept>
