# How this project was made

The path from a question to a working tool. The final decisions, with their reasons, are in [DECISIONS.md](DECISIONS.md).

**Who does what:** Sebastian chooses the problem, takes the decisions and reviews the work. Claude researches, measures, drafts and writes code with him.

## The path

```mermaid
flowchart LR
  A[Study PIOS<br/>from public pages] --> B[Measure a real<br/>public source]
  B --> C[Choose<br/>one problem]
  C --> D[Build the guard]
  D --> E[Prove it<br/>with a drill]
  E --> F[Tell it<br/>as a story]
```

| Phase | What we did | What came out of it |
|---|---|---|
| Study | Read Codara's public pages and public code | PIOS depends on information that arrives from outside |
| Measure | Counted the contracts on each page of a real public list | A program that reads only the first page sees 30 of 81, and no error appears |
| Choose | Compared several ideas, and looked for real cases of each failure | One problem: the information may be incomplete, wrong, changed or gone, and nobody knows |
| Build | A reader, a breaker and a guard that compares, recovers, counts again and reports | 30 returns to 81. Without the guard, it stays at 30 |
| Extend | The same idea for a text that changes, a post that disappears and a date that is shown wrong | Four questions, and a report that finds the mistake that repeats |
| Prove | A drill that breaks saved copies in eight ways | All pass with the guard. Without it, only "Break nothing" passes |
| Tell | Real cases, the tool, the story of one client, and two acts: without the guard and with it | A person with no technical background can follow it, and a technical one can open the code of each step |
| Design | Read standards, books and similar systems, and everything that Codara has published about PIOS | An audit gate that fits in PIOS, with the names that engineers use, proved in PostgreSQL and in TLA+ |

## The method

1. **Explain first.** Each step was explained in plain words before writing code.
2. **Test first.** Each test had to fail for the right reason, and then pass.
3. **Break it on purpose.** After each step, the code was damaged in a copy, to see if the tests noticed. When they did not, a new test was written.
4. **Look at it.** Each screen was opened in Chrome at laptop and phone size.
5. **Decide.** Sebastian looked at the result, and approved it or changed it.

## Questions that shaped the design

| Sebastian's question | What it decided |
|---|---|
| What is the guard doing? | The guard is the centre, and the drill supports it |
| Does each client have its own sources? | One guard inside each client's PIOS |
| Why not add what is missing? | The guard recovers it, and still reports |
| Is the drill internal? | Yes: one drill, inside Codara, on copies |
| Does the client see what the source says? | A fourth question, and a report with the pattern |
| How does the guard find out, and why tell the team? | Every step has a short technical note |
| What gets better, the guard or PIOS? | PIOS: the team corrects its reader, so that the mistake does not come back |
| Is this a real program? | Every step names its script and links to its code |
| Is it practical with thousands of texts? | A plan of visits that get further apart, and then stop |
| How would it fit in the real PIOS? | An audit gate before the engine, and a table of what is known and what is supposed |

## How the parts work together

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

## How we checked the facts

- **The data:** the saved copy was compared with the extracted original using a checksum, a code that changes if one character changes. They matched.
- **The counts:** taken by a program from the official list, not by hand.
- **The real cases:** each number was read in the original page or study, which is linked next to it.
- **The code:** more than 220 tests run without internet.
- **The SQL:** the tests run it in PGlite, which is PostgreSQL inside Node.js. Its tables and statements were also accepted by a normal PostgreSQL 17 server.
- **The model:** checked with TLC, the tool of TLA+. The design passes, and each planted mistake breaks its rule.
- **The concepts:** each link was opened, to see that it says what we use it for.
- **The tests:** each part was broken on purpose. Most breaks were noticed at once. The others showed what was missing, such as a test for the label "invented example" and one for the crossed-out date. Now they exist.
- **The page:** opened in Chrome at laptop and phone size, with the keyboard, with quick presses and with "reduce motion" active, without errors.
- **Not checked:** `.codara/verify.json` has not run inside Codara Studio.

## Where each thing is written

| Question | File |
|---|---|
| What is this? | [README.md](../README.md) |
| What are the rules? | [CLAUDE.md](../CLAUDE.md) |
| What was built, step by step? | [PLAN.md](PLAN.md) |
| How would it work in a real PIOS? | [ENGINEERING.md](ENGINEERING.md) |
| Why was it decided? | [DECISIONS.md](DECISIONS.md) |
| How should it look? | [DESIGN.md](DESIGN.md) |
| Where is the data from? | [data/README.md](../data/README.md) |
