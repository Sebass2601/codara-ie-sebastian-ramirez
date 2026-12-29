# Source guard

**Is the information complete, unchanged and still there?**

A small live demo by Sebastian Ramirez, made as an exercise for [Codara Solutions](https://www.codarasolutions.com).

**Try it: [source-guard.codara.cloud](https://source-guard.codara.cloud)**

![The guard compares the public list with what was saved, and finds 51 missing contracts](design/screen-story.png)

## Try it in two minutes

1. **Press Play.** Follow 81 real contracts, and see 51 of them get lost without an error. Then turn the guard off and see who notices. Client B, a software company, has the same failure with its own contracts: it sees 6 of 20.
2. **Press "Check a real source".** Choose a day, and the guard checks that day's official gazette of Spain, live. On 29 December 2026, a simple reader misses 40 of 220 notices, including all 6 laws and general rules.
3. **Press "Run the drill".** It breaks saved copies in seven ways, to prove that the guard still notices.

![A live check of the official gazette: a simple reader misses 40 of 220 notices](design/screen-real.png)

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

## Run it on your computer

It needs Node 22.

```bash
npm install
npm run dev      # the page, at localhost:3000
npm test         # all the tests, without internet
npm run drill    # the seven rehearsals, in the terminal
```

## What this is not

It is a small imitation built from public information. It is not PIOS, it has no access to PIOS, and I do not know how much of this PIOS already covers. The clients are invented. Nothing is sent to anyone.

The simple reader of the gazette was written for this demo, with a common mistake. The page also lists what the guard cannot catch.

## Read more

- [How it was made](docs/PROCESS.md)
- [How it should look](docs/DESIGN.md)
- [Plan, step by step](docs/PLAN.md)
- [Decisions, mistakes and hours](docs/DECISIONS.md)
- [Where the data comes from](data/README.md)

Built with Claude Code, one reviewed step at a time.
