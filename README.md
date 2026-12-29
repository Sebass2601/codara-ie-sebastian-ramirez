# Source guard

**Is the information complete, unchanged and still there?**

A small live demo by Sebastian Ramirez, made as an exercise for [Codara Solutions](https://www.codarasolutions.com).

![The guard finds 51 missing contracts](design/reference.png)

## The problem

A client may be deciding on information that is incomplete, has changed or no longer exists, and nobody knows.

An example with real data: on 28 December 2026, Spain's list of public contracts held 81 construction contracts open to offers in its three newest pages. A program that reads only the first page shows **30**, and no error appears. The largest of the 81, worth €70.7 million before tax, is one of the 51 it misses.

## The idea

- **The guard** would live inside each client's PIOS. It compares what a source published with what was saved, recovers what it can, and always reports to the team.
- **The drill** would run only inside Codara. It breaks saved copies on purpose, to prove that the guard still notices.

Each real failure becomes a new drill, and the improved guard protects every client.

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
  D -- improved guard --> A
  D -- improved guard --> B
  D -- improved guard --> C
```

## Status

| Part | State |
|---|---|
| Visual reference | Ready: download `design/reference.html` and open it in a browser. Its results are written by hand, and its colours are the first version |
| App skeleton | Ready: one page, its tests and the build. Run `npm install` and `npm run dev` with Node 22 |
| Engine | Ready for lost pages, a changed article and a deleted post, checked by `npm test` |
| Follow a reading | Ready: three questions, each with its story, played from what the engine did |
| Check a real source now | Ready: choose a day, and the guard checks that day's official gazette of Spain, live |
| Drill lab | Ready: seven rehearsals, on the page and with `npm run drill`. It needs no installation, only Node 22 |
| Live link | [source-guard.codara.cloud](https://source-guard.codara.cloud). Each version is published by hand, so it may be one step behind this code |

## What this is not

It is a small imitation built from public information. It is not PIOS, it has no access to PIOS, and I do not know how much of this PIOS already covers. The clients are invented. Nothing is sent to anyone.

## Read more

- [How it was made](docs/PROCESS.md)
- [How it should look](docs/DESIGN.md)
- [Plan, step by step](docs/PLAN.md)
- [Decisions, mistakes and hours](docs/DECISIONS.md)
- [Where the data comes from](data/README.md)

Built with Claude Code, one reviewed step at a time.
