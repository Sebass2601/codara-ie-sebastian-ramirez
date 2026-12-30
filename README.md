# Source guard

**Is the information complete, right, unchanged and still there?**

A small live demo by Sebastian Ramirez, made as an exercise for [Codara Solutions](https://www.codarasolutions.com).

**Try it: [source-guard.codara.cloud](https://source-guard.codara.cloud)**

![The guard compares each date with the source, and finds the same mistake 12 times](design/screen-story.png)

## Try it in two minutes

1. **Start with the real cases.** Four of them, each with its source. Move with Next and Back.
2. **Meet the tool.** Where it would sit in PIOS, and how the team would work with it. A second page explains the program behind the screen: its technology, and the concept and the script of each step.
3. **Follow the story of one client,** an invented construction company with real contracts. First without the guard, until the damage is done. Then turn the guard on, and compare the two endings. In "Does it match the source?", 12 of 81 deadlines are wrong, and the guard sees that it is the same mistake 12 times.
4. **Press "Run the drill".** It breaks saved copies in eight ways, to prove that the guard still notices. Then it breaks every contract, page, fact and sentence, one at a time: 630 faults.
5. **Move the control in "Why a gap matters: PIOS can miss an alert".** It shows why a gap is worse than a missing row.

## The problem

A client may be deciding on information that is incomplete, wrong, changed or gone, and nobody knows.

An example with real data: on 28 December 2026, Spain's list of public contracts held 81 construction contracts open to offers in its three newest pages. A program that reads only the first page shows **30**, and no error appears. The largest of the 81, worth €70.7 million before tax, is one of the 51 it misses.

## The idea

- **The guard** would live inside each client's PIOS. It compares what a source published with what was saved and with what the client sees. It recovers what it can, and always reports to the team. If the same mistake repeats, it reports the pattern.
- **The drill** would run only inside Codara. It breaks saved copies on purpose, to prove that the guard still notices.

Each real failure becomes a new drill. The team corrects PIOS, so that its reader does not make the same mistake again, and the better PIOS goes to every client.

```mermaid
flowchart TB
  subgraph Clients
    A["PIOS of client A<br/>guard"]
    B["PIOS of client B<br/>guard"]
    C["PIOS of client C<br/>guard"]
  end
  subgraph Codara["Inside Codara"]
    T["Team<br/>finds the cause"] --> D["Drill<br/>repeats the failure on a copy"]
  end
  A -- report --> T
  D -- better PIOS --> A
  D -- better PIOS --> B
  D -- better PIOS --> C
```

## The engineering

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
| Fault injection | The drill breaks copies on purpose, and measures what the guard finds |
| Model checking | TLA+ tries every order of events, as Codara does with Codara Studio |

The whole design, with what is known about PIOS and what is supposed, is in [ENGINEERING.md](docs/ENGINEERING.md).

## How it is built

It is a real program, and the page only draws what it finds. The guard is written in **TypeScript** and runs on **Node.js**. It uses no AI and no other library: it follows fixed rules, so the same data always gives the same answer.

| File | What it does |
|---|---|
| [reader.ts](src/engine/reader.ts) | Reads the list page by page, as a client's PIOS would |
| [breaker.ts](src/engine/breaker.ts) | Damages a copy on purpose, only for the demo and the drill |
| [guard.ts](src/engine/guard.ts) | Finds what is missing, changed or gone, and recovers what it can |
| [matchGuard.ts](src/engine/matchGuard.ts) | Compares what the client sees with the source, and finds mistakes that repeat |
| [audit.ts](src/engine/audit.ts) | Measures the completeness of a reading, and opens or closes the gate |
| [report.ts](src/engine/report.ts) | Writes what the client reads and what the team receives |
| [drill.ts](src/engine/drill.ts) | Runs the eight rehearsals, and compares what was expected with what was found |
| [campaign.ts](src/engine/campaign.ts) | Breaks one thing at a time in every possible place |
| [db/](db/audit.sql) | The same audit in PostgreSQL. The tests check that both agree |
| [verification/](verification/SourceGuard.tla) | The model of the design, in TLA+ |

The guard never knows what the breaker did. A test checks it. The page is made with Next.js, and the tests with Vitest.

## Run it on your computer

It needs Node 22.

```bash
npm install
npm run dev      # the page, at localhost:3000
npm test         # all the tests, without internet
npm run drill    # the eight rehearsals and the campaign, in the terminal
npm run verify:model    # the model of the design. It needs Docker
```

## What this is not

It is a small imitation built from public information. It is not PIOS, it has no access to PIOS, and I do not know how much of this PIOS already covers. The client is invented. Nothing is sent to anyone.

The contracts are real, from a saved copy with its date. Every failure is made on purpose on that copy, and the article and the post are invented examples. The page also lists what the guard cannot catch.

## Read more

- [Engineering design](docs/ENGINEERING.md)
- [How it was made](docs/PROCESS.md)
- [How it should look](docs/DESIGN.md)
- [Plan, step by step](docs/PLAN.md)
- [Decisions](docs/DECISIONS.md)
- [Where the data comes from](data/README.md)

Built with Claude Code, one reviewed step at a time.
