# Engineering design

How the guard would work inside a real PIOS, with the names that engineers use. The page shows the same design in shorter words.

**In one sentence:** the guard is an audit gate between the jobs that read the sources and the engine that decides. It proves that a reading is complete before anything that counts can use it.

## 1. What we know about PIOS, and what we suppose

We have not seen the inside of PIOS. Everything below comes from public pages, read in December 2026.

| Fact | Where Codara says it | What follows |
|---|---|---|
| It reads press, social media, official gazettes and websites | [Page of PIOS](https://www.codarasolutions.com/pios) | One check for lists, another for texts |
| It keeps what it reads, with date and version | [PIOS and media monitoring](https://www.codarasolutions.com/comparativas/pios-vs-seguimiento-de-medios) | There is an old version to compare with |
| Each organisation has its own database and storage | [Page of PIOS](https://www.codarasolutions.com/pios) | One guard for each client, and no column for the client |
| The Codara Intelligence Engine compares new signals with the usual numbers | [Page of PIOS](https://www.codarasolutions.com/pios) | A gap can hide an alert, so the audit goes before the engine |
| A person confirms or dismisses each signal, and the reason is recorded | [Page of PIOS](https://www.codarasolutions.com/pios) | The guard marks and recovers, and never decides for the client |

**We suppose** that scheduled jobs read the sources and that the notes are in PostgreSQL. Codara says that it [hosts its own client products on Codara Cloud](https://codaracloud.com/llms.txt), and that platform offers both. If the real design is different, sections 3 and 4 change, and the rules of section 2 do not.

```mermaid
flowchart LR
  S[Sources] --> R[Reading jobs]
  R --> L[(Landing<br/>as it came)]
  L --> N[(Notes<br/>one row per item)]
  N --> G{Audit gate}
  G -- open --> E[Intelligence Engine]
  G -- closed --> W[Alerts that count wait]
  E --> P[A person confirms<br/>or dismisses]
  G -. walks the source on its own .-> S
  G -. backfill .-> N
  G -. report .-> T[Codara team]
```

## 2. The rules

1. **Never falsely complete.** If the screen says "complete", nothing is missing up to the bookmark.
2. **Never silent.** Every gap leaves a report, also when it was recovered.
3. **No false alarm.** What was published after the reading began is not a gap.
4. **Nothing is lost forever.** If the source keeps answering, every item arrives in the end.

They are written three times: as tests, as a constraint of the database (the first one) and as a formal model.

### The failure behind them

A job that stops halfway ends with exit code 0. To the platform it is a success, because [a job reports a failure with a number other than zero](https://codaracloud.com/docs/guides/jobs). The public list is a *paged feed*, and its standard says that ["paged feeds are lossy"](https://www.rfc-editor.org/rfc/rfc5005.html#section-3) and that a program should not show one as complete. Nothing in the middle can prove that all arrived: only [the two ends can](https://web.mit.edu/Saltzer/www/publications/endtoend/endtoend.pdf).

## 3. The audit of one reading

| Step | Concept | What happens | Code |
|---|---|---|---|
| Fix the window | High watermark | Only what is newer than the bookmark, and not newer than the start of the reading, is judged | [run.ts](../src/engine/run.ts) |
| Walk the source again | Out-of-band validation | The guard uses its own code, so a mistake of the reader cannot fool both | [guard.ts](../src/engine/guard.ts) |
| Compare | Reconciliation | By id. Counting is not enough: a repeated item can hide a missing one | [guard.ts](../src/engine/guard.ts) |
| Recover | Idempotent backfill | Only the pages with missing ids, and each item once | [guard.ts](../src/engine/guard.ts) |
| Count again | End-to-end check | Having tried is not proof | [guard.ts](../src/engine/guard.ts) |
| Write the audit | Completeness indicator | The share that arrived, before and after. It is empty when nobody knows the total | [audit.ts](../src/engine/audit.ts) |
| Open or close the gate | Write, audit, publish | The bookmark moves only if the gate opens | [audit.sql](../db/audit.sql) |

```mermaid
sequenceDiagram
  participant S as Public source
  participant R as Reader
  participant G as Guard
  participant P as Client's PIOS
  participant T as Codara team
  S->>R: Page 1 of 3
  Note over R: Stops early, without an error
  R->>P: 30 contracts
  Note over G: Gate closed
  G->>S: What did you publish?
  S-->>G: 81 contracts
  G->>P: What did you save?
  P-->>G: 30 contracts
  G->>S: Send me the 51 missing
  G->>P: 51 recovered, marked late
  Note over G: Counts again. Gate open
  G->>T: Report: what failed and what was recovered
```

**What a closed gate stops.** Items that arrived are proof that something happened, so an alert that they already justify goes out. What waits is any conclusion that depends on *how few* there are. PIOS shows an example of 64 news items when 16 are usual. If only 37% arrive, which is what the first story measures, 64 look like 24, and an alert set at twice the usual number stays quiet. [signal.ts](../src/engine/signal.ts) makes this calculation. The limit of twice is our assumption.

**Texts** have no list to compare with. The guard compares the SHA-256 of the saved text with the SHA-256 of the original. If they are equal, it stops. If not, it looks for the sentences that changed. Only a clear "it does not exist" ([404 or 410](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.11)) means deleted.

**A repair or a note.** If something is missing or does not match, PIOS made the mistake: the report asks for a repair, and the failure becomes a drill. If a text changed or is gone, the source did it: the client is warned, and the team gets a note. The note asks to check the alerts that used the text. It also says that many changes together can mean that the reader is broken. The demo does not count them yet.

### When to go back

A list is cheap: one reading checks everything in it. In the saved copy, 3 pages cover 1,381 updates. Texts are the problem, because each one is a visit. Search engines call it a [crawl budget](https://developers.google.com/crawling/docs/crawl-budget).

[schedule.ts](../src/engine/schedule.ts) doubles the wait after each visit: 1 hour, 3, 7, 15 and so on, until 2,047 hours, which is day 85. Then it stops.

| With 1,000 new texts a day (an invented number) | Visits for each text | Visits on day 1 | Visits on day 365 |
|---|---|---|---|
| Every hour on the first day, then once a day forever | No limit | 24,000 | 388,000, and growing |
| Twice the wait after each visit | 11 | 4,000 | 11,000, the same since day 86 |

- **Check before use.** If an alert is about to use a text, the guard goes back first, whatever its age.
- **Ask cheaply.** A conditional request lets a website answer "not modified" without sending the page.
- **One visit after a pause.** If the guard was stopped for days, it makes one visit and not all the ones it missed.

## 4. The data

[schema.sql](../db/schema.sql) has the tables that the guard would add. The demo on the page does not use a database. The tests run this SQL in a real PostgreSQL ([PGlite](https://pglite.dev), which needs no server) and check that it writes the same audit as the engine for 14 readings.

| Table | One row is | Why |
|---|---|---|
| `checkpoint` | The bookmark of a source | It is the start of the next window |
| `reading` | One run of a job, with its window | An audit needs to know what it judges |
| `landing` | One item as it arrived | Rows are only added, so a repetition is visible |
| `manifest` | One item that the guard saw in the source | It is the other side of the comparison |
| `note` | One item that PIOS uses, with the reading and the page that brought it | Its provenance |
| `audit` | The result for one reading | There is one also when nothing is wrong |

- The constraint `gate_needs_proof` refuses an open gate if the total is unknown, if anything is missing or if anything is repeated.
- The audit and the move of the bookmark are one statement, so both happen or neither does.
- An older version never replaces a newer one.

## 5. How the design is proved

| Proof | What it tries | Command |
|---|---|---|
| Tests | Each rule, one case at a time | `npm test` |
| Drill, the reader | The formats that failed before, and a real week, read by the corrected reader | `npm run drill` |
| Drill, the guard | Eight failures that we chose | `npm run drill` |
| Campaign | One fault in every possible place: each contract, page, fact and sentence. Also healthy readings, to look for false alarms | `npm run drill` |
| Model | Every order in which the events can happen, for up to five items | `npm run verify:model` |

**The reader goes first.** A correction changes the reader, and the guard has its own code. So a bad correction breaks the reader, and the guard would still pass. The drill gives the corrected reader four saved files, compares the ids one by one, and ends with an error if one notice is missing. For the real week, the guard counts, because it does not share code with the reader. With the first correction, which is not enough, two of the four fail: one department alone, and the real week.

**Then the guard, always.** It runs even when only the reader changed, because the guard judges that change. A broken guard is silent, so it could say that nothing is missing, and a bad reader would reach every client.

Nothing blocks a publication by itself. The team must run the two drills, with one command, before a new version goes out.

With the saved copy, the campaign makes 630 faults. The guard finds and solves all of them, with no false alarm in 97 healthy readings. "Solved" means recovered, corrected, or held and marked for a person. This covers the faults that we know how to make, and no others.

The model is in [SourceGuard.tla](../verification/SourceGuard.tla). TLC checks it inside Docker, as [Codara Studio does with its own models](https://github.com/codara-solutions/codara-studio/tree/main/verification/worktrees). Four more files put a mistake in on purpose, and the check fails if the model does not find it:

| Mistake | Rule that it breaks |
|---|---|
| Believe a reader that ended without an error | Never falsely complete |
| Say "complete" without counting again | Never falsely complete |
| Judge what was published after the reading began | No false alarm |
| Recover the gap and tell nobody | Never silent |

A model checks the design, and not the code. The tests connect the two, and they do it by example.

## 6. Similar work

| System | What it does | What we took |
|---|---|---|
| [Google, data integrity](https://sre.google/sre-book/data-integrity/) | Validates data outside the program that writes it | The guard does not share code with the reader |
| [Spotify, event delivery](https://sre.google/workbook/data-processing/) | Compares the counts of published and delivered events, and has a target for completeness | The completeness of each reading |
| [Netflix, write, audit, publish](https://lakefs.io/blog/data-engineering-patterns-write-audit-publish/) | Checks new data before anyone uses it | The gate |
| [SQLite, regression tests](https://www.sqlite.org/testing.html#regression_testing) | Does not consider a bug fixed until there is a test that shows it | The first group of the drill |
| [Principles of Chaos](https://principlesofchaos.org/) | Injects failures and compares with a normal state | The second group of the drill, with "Break nothing" as the normal state |
| [Codara Studio](https://github.com/codara-solutions/codara-studio/tree/main/verification/worktrees) | Checks its designs with TLA+, with mistakes put in on purpose | The model |

The difference is the reader of the result. Those systems warn an engineer. This one also tells the client, in plain words, how far the screen can be trusted.

## 7. What is still open

The demo reads saved copies and one live source, saves nothing, starts by hand and has been tested with about a hundred contracts. [PLAN.md](PLAN.md#what-comes-next) says what a real version would need. These are the open points of the design itself:

| Open point | What happens today | A way forward |
|---|---|---|
| Two updates in the same minute, one before the reading begins and one after | The bookmark could pass the second one | Start each window a little before the bookmark. The backfill already accepts repetitions |
| A list that moves during the recovery | It says "incomplete", and never "complete" | Read the list again from the start |
| The cost of reading twice | The guard reads the whole list again | A [conditional request](https://www.rfc-editor.org/rfc/rfc9110.html#section-13), where the source allows it |
| The rhythm of each source | The same plan for every text. It is our proposal | A plan for each source, from its history of changes |
| A change between two late visits | It is seen at the next visit, or when an alert uses the text | Show the client the date of the last visit |
| Sources without a list | The completeness is unknown, and the gate stays closed | A person decides what to do with them |

The full list of concepts, each with its public source, is in [concepts.ts](../src/engine/concepts.ts). On the page, each step links to its own.
