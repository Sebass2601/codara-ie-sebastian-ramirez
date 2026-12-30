# How this project was made

A short record of the path from the question to the tool. It is updated at the end of each step in [PLAN.md](PLAN.md).

**Who does what:** Sebastian chooses the problem, takes the decisions and reviews the work. Claude researches, measures, drafts and writes code with him.

## The path so far

```mermaid
flowchart LR
  A[Study the product<br/>from public pages] --> B[Test real<br/>public sources]
  B --> C[List what can fail<br/>without an error]
  C --> D[Choose one problem]
  D --> E[Guard and drill]
  E --> F[Visual reference]
  F --> G[Build step by step]
```

| Step | What we did | What came out of it |
|---|---|---|
| 1. Study | Read Codara's public pages and public code | PIOS depends on information that arrives from outside |
| 2. Test | Read official gazettes and contract lists from Spain and Mexico | Several ways to lose information without seeing an error |
| 3. Choose | Compared several ideas and asked simple questions about each | One problem: the information may be missing, changed or gone, and nobody knows |
| 4. Shape | Went from a tool that only breaks data to a guard with a drill | See the table below |
| 5. Measure | Counted the contracts on each page of a real list | 30 of 81 on the first page |
| 6. Draw | Made a visual reference before any app code | [design/reference.html](../design/reference.html) |
| 7. Build | Step 1 of the plan: the skeleton of the app, with a new look based on Codara's public website | A first page with real data, its tests and a build that passes |
| 8. Read and break | Step 3 of the plan: a reader that stops at the bookmark, and a breaker that hides pages from it | 81 and 20 contracts in a healthy reading, 30 and 6 after losing two pages, without an error |
| 9. Guard and report | Step 4 of the plan: a guard that compares, recovers, counts again and reports | 30 returns to 81, and 6 to 20. Without the guard they stay at 30 and 6, without an error |
| 10. Publish | Step 2 of the plan, after the engine: the first page on Codara Cloud | [A public link](https://source-guard.codara.cloud). A push does not change it: each new version is published by hand |
| 11. Show | Step 5 of the plan: six scenes played from the trace, with the guard on or off | A person can follow the 51 missing contracts on a laptop or a phone |
| 12. Changed and gone | Step 6 of the plan: an invented article that changes one date, and an invented post that disappears | The old and the new text side by side, and a saved copy marked "no longer online" |
| 13. Check a real source | Sebastian asked if a demo on saved copies was enough. Now the guard also reads the official gazette live | On 29 December, a simple reader misses 40 of 220 notices, including all 6 laws and general rules |
| 14. Prove the guard | Step 8 of the plan: a drill that breaks saved copies in seven ways | All seven pass with the guard, and only "Break nothing" passes without it. The last failure came from the real gazette |
| 15. Final check | Step 9 of the plan: the whole history, a fresh copy from GitHub, four screen sizes, the keyboard and two browsers | No keys or private files. What is left is in [PLAN.md](PLAN.md) |
| 16. A second client | The same failure for a software company | Each client sees only its own contracts: 6 of 20 |
| 17. Is the problem real? | Looked for real cases and for how other products deal with it | It is real, and parts of the solution exist. Four cases with their sources now open the page |
| 18. Tell the story | Real cases, a client to choose, and two acts: without the guard and with it | The page opens with the reason, and ends with two results side by side |
| 19. What the client sees | A guard that compares each fact on the screen with the source, and looks for mistakes that repeat | 12 of 81 deadlines are wrong in the demo, and the report says that it is one mistake, 12 times |
| 20. Make it tangible | The drill shows every check, with what it expected and what it found, and the real files and tests behind it. A new part introduces the tool in two pages: what it does, and the program behind it. Every step of the stories names its script and links to its code | Without the guard, the page shows exactly where each drill fails: expected 51, found 0 |

## Questions that changed the design

| Sebastian's question | What changed |
|---|---|
| What is the guard doing? | The guard became the centre, and the drill its support |
| Does each client have its own sources? | One guard inside each client's PIOS |
| Why not add what is missing? | The guard recovers it, and still reports |
| Do other sources cause more problems? | Three questions instead of one source |
| Is the drill internal? | Yes: one drill, inside Codara, on copies |
| Nothing is done in reality. Is this sufficient? | A live check of a real source, built before the drill lab |
| Does the client see what the source says? | A fourth question, and a report with the pattern |
| Is the first case too old? | The opening now starts with three cases from 2025 and 2026 |
| Do the extra features help the story? | The searcher and the live check were removed. What the live check taught us stays as a drill |
| How does the guard find out, and why tell the team? | Every step has a short technical note. It says what this demo does, and what a real PIOS would do |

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
  G->>S: What did you publish?
  S-->>G: 81 contracts
  G->>P: What did you save?
  P-->>G: 30 contracts
  G->>S: Send me the 51 missing
  G->>P: 51 recovered, marked late
  G->>T: Report: what failed and what was recovered
```

## How we checked the facts

- **The data:** the copy was compared with the extracted original using a checksum, a code that changes if one character changes. They matched.
- **The counts:** taken by a program from the official list, not by hand.
- **The visual reference:** opened at desktop and phone size, without errors.
- **The guard:** tested on this list and on an invented one. It was also broken on purpose in nine ways, and the tests noticed every one.
- **The two texts:** broken on purpose in eleven ways. The tests noticed ten. The one they missed was removing the label "invented example", so it now has its own test.
- **The live check, now removed from the page:** its numbers for 28 and 29 December match a separate count with another program. Nine deliberate breaks: the tests noticed eight, and the ninth showed a line that was not needed.
- **The drill:** ten deliberate breaks, and the tests noticed all of them. Seven damaged the guard, and the drill noticed each one by itself.
- **The second client:** four deliberate breaks, and the tests noticed three. The one they missed gave client B the first run of client A, so it now has its own test.
- **The real cases:** each number was read in the original page or study, which is linked next to it. In the opening, three are from 2025 and 2026, and the last one is a study of 2024 about pages from 2013.
- **What the client sees:** sixteen deliberate breaks of the new check and the new story. The tests noticed fifteen. The one they missed removed the label "invented example" from the new panel, so it now has its own test.
- **The new page:** opened in Chrome at laptop and phone size, with the keyboard, with quick presses and with "reduce motion" active, without errors.
- **The moment when a date changes:** seven deliberate breaks. The tests noticed six. The one they missed left the crossed-out date on the screen when the guard was already comparing, so it now has its own test.
- **The file for Codara Studio:** `.codara/verify.json` follows the rules in their public code, and its command runs in a clean copy. It has not run inside Codara Studio.
- **Not checked yet:** the contract list, live. It is too slow for a page.

## Where each thing is written

| Question | File |
|---|---|
| What is this? | [README.md](../README.md) |
| What are the rules? | [CLAUDE.md](../CLAUDE.md) |
| What comes next? | [PLAN.md](PLAN.md) |
| Why was it decided? | [DECISIONS.md](DECISIONS.md) |
| How should it look? | [DESIGN.md](DESIGN.md) |
| Where is the data from? | [data/README.md](../data/README.md) |
