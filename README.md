# Source guard

**Is the information complete, right, unchanged and still there?**

A small live demo by Sebastian Ramirez, made as an exercise for [Codara Solutions](https://www.codarasolutions.com).

**Try it: [source-guard.codara.cloud](https://source-guard.codara.cloud)**

![The guard compares each date with the source, and finds the same mistake 12 times](design/screen-story.png)

## Try it in two minutes

1. **Start with the real cases.** Four of them, each with its source. Move with Next and Back.
2. **Meet the tool.** What it would do for each client, and how the team would work with it. A second page explains the program behind the screen: its technology, and the script of each step.
3. **Choose a client.** Each one has a goal and its own real contracts.
4. **Follow its screen.** First without the guard, until the damage is done. Then turn the guard on, and compare the two endings. In "Does it match the source?", 12 of 81 deadlines are wrong, and the guard sees that it is the same mistake 12 times.
5. **Press "Run the drill".** It breaks saved copies in eight ways, to prove that the guard still notices. Open the checks of each one to see what it expected and what it found.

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

## Run it on your computer

It needs Node 22.

```bash
npm install
npm run dev      # the page, at localhost:3000
npm test         # all the tests, without internet
npm run drill    # the eight rehearsals, in the terminal
```

## What this is not

It is a small imitation built from public information. It is not PIOS, it has no access to PIOS, and I do not know how much of this PIOS already covers. The clients are invented. Nothing is sent to anyone.

The simple reader of the gazette was written for this demo, with a common mistake. The page also lists what the guard cannot catch.

## Read more

- [How it was made](docs/PROCESS.md)
- [How it should look](docs/DESIGN.md)
- [Plan, step by step](docs/PLAN.md)
- [Decisions](docs/DECISIONS.md)
- [Where the data comes from](data/README.md)

Built with Claude Code, one reviewed step at a time.
