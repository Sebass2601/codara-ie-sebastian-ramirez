# Source guard

**Is the information complete, right, unchanged and still there?**

A small live demo by Sebastian Ramirez, made as an exercise for [Codara Solutions](https://www.codarasolutions.com).

**Try it: [source-guard.codara.cloud](https://source-guard.codara.cloud)**

![The guard compares each date with the source, and finds the same mistake 12 times](design/screen-story.png)

## 1. The problem

A client may be deciding on information that is incomplete, wrong, changed or gone, and nobody knows.

An example with real data: on 28 December 2026, the three newest pages of Spain's list of public contracts held 81 construction contracts open to offers. A program that reads only the first page shows **30**, and no error appears. The largest of the 81, worth €70.7 million before tax, is one of the 51 it misses.

## 2. The tool

- **The guard** would live inside each client's PIOS. It compares what a source published with what was saved and with what the client sees. It recovers what it can, and always reports to the team: a repair if PIOS made the mistake, or a note if the source changed.
- **The drill** would run only inside Codara, on saved copies. It tests the reader first: before a corrected reader goes to any client, it must save every notice of the formats that failed before. Then it breaks a copy on purpose, to prove that the guard still notices.

```mermaid
flowchart LR
  G["Guard<br/>in each client's PIOS"] -- report --> T["Codara team<br/>corrects the cause"]
  T --> D["Drill<br/>tests the new reader, and then the guard"]
  D -- better PIOS --> G
```

## 3. How it works

The guard is an **audit gate** between the jobs that read the sources and the engine that decides. One rule holds it together: nothing is "complete" without proof.

```mermaid
flowchart LR
  S[Sources] --> R[Reading jobs] --> N[(Saved notes)] --> G{Audit gate}
  G -- open --> E[Intelligence Engine] --> P[The client]
  G -. walks the source on its own .-> S
  G -. recovers .-> N
```

| Concept | How the guard uses it |
|---|---|
| High watermark | A bookmark that moves only when the gate opens |
| Out-of-band validation | It reads the source again with its own code |
| Reconciliation | It compares ids, and then each fact, and not only the counts |
| Idempotent backfill | It recovers only what is missing, and each item once |
| Completeness indicator | It measures the share that arrived, before and after |
| Crawl budget | It goes back to each text less and less, so the work does not grow forever |
| Regression test | The drill gives the new reader every format that failed before |
| Fault injection | The drill breaks copies on purpose, and measures what the guard finds |
| Model checking | TLA+ tries every order of events in a small model of the design |

The whole design is in [ENGINEERING.md](docs/ENGINEERING.md).

## 4. See it on the page

1. **Real cases.** Four of them, each with its source.
2. **The tool.** Where it would sit in PIOS, and the program behind it.
3. **The story.** An invented construction company with real contracts, first without the guard and then with it.
4. **One week at Codara.** You press the PIOS reader, and the real official gazette travels to each PIOS, live. Then come the reports, one failure that repeats, its cause, its correction, the drill that tests the corrected reader, the drill that tests the guard and a better PIOS for every client.
5. **Engineering.** What really runs behind the page, how it would fit in the real PIOS, what the guard cannot catch and how it can grow.

The source of the data, and what is invented, stay below every part.

## 5. The code

The guard is written in **TypeScript** and runs on **Node.js**. It uses no AI and no other library: it follows fixed rules, so the same data always gives the same answer. The page is made with Next.js, and only draws what the program finds.

| File | What it does |
|---|---|
| [reader.ts](src/engine/reader.ts) | Reads the list page by page, as a client's PIOS would |
| [breaker.ts](src/engine/breaker.ts) | Damages a copy on purpose, only for the demo and the drill |
| [guard.ts](src/engine/guard.ts) | Finds what is missing, changed or gone, and recovers what it can |
| [matchGuard.ts](src/engine/matchGuard.ts) | Compares what the client sees with the source, and finds mistakes that repeat |
| [audit.ts](src/engine/audit.ts) | Measures the completeness of a reading, and opens or closes the gate |
| [report.ts](src/engine/report.ts) | Writes what the client reads and what the team receives |
| [drill.ts](src/engine/drill.ts) and [campaign.ts](src/engine/campaign.ts) | Run four tests of the reader and eight of the guard, and then one fault in every possible place: 630 |
| [week.ts](src/engine/week.ts) | Runs a week of the official gazette in several PIOSs, and groups their reports |
| [db/](db/audit.sql) | The same audit in PostgreSQL. The tests check that both agree |
| [verification/](verification/SourceGuard.tla) | The model of the design, in TLA+ |

The guard never knows what the breaker did. A test checks it.

It needs Node 22:

```bash
npm install
npm run dev             # the page, at localhost:3000
npm test                # all the tests, without internet
npm run drill           # the tests of the reader and of the guard, and the campaign
npm run drill -- --first-correction    # a reader that is not ready. It must fail
npm run verify:model    # the model of the design. It needs Docker
```

## 6. Limits

- **It is a small imitation**, built from public information. It is not PIOS, it has no access to PIOS, and I do not know how much of this PIOS already covers.
- **The contracts and the gazette are real.** The clients, the article and the post are invented examples. In the story, every failure is made on purpose on a saved copy. In the week at Codara, the notices are lost by a reader that we wrote with a common mistake. Nothing is sent to anyone.
- **A real version would still need** live sources, a memory, a scheduler and a test at a larger scale. See [what comes next](docs/PLAN.md#what-comes-next).

## Read more

| Question | File |
|---|---|
| How would it work in a real PIOS? | [ENGINEERING.md](docs/ENGINEERING.md) |
| Why is it like this? | [DECISIONS.md](docs/DECISIONS.md) |
| What are the steps, and what comes next? | [PLAN.md](docs/PLAN.md) |
| How was it made and checked? | [PROCESS.md](docs/PROCESS.md) |
| How should it look? | [DESIGN.md](docs/DESIGN.md) |
| Where is the data from? | [data/README.md](data/README.md) |

Built with Claude Code. Sebastian takes the decisions and reviews the work.
