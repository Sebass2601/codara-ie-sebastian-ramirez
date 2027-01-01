# Source guard

Instructions for Claude Code in this repository. Read this file, `docs/ENGINEERING.md`, `docs/DESIGN.md` and `docs/PLAN.md` before writing code.

This repository is **public**. Write every file, commit and comment as if anyone could read it.

## What we are building

A small live demo for Codara Solutions, made by Sebastian Ramirez as an internship exercise.

**The problem:** a client may be deciding on information that is incomplete, wrong, changed or gone, and nobody knows.

**The tool has two parts:**

- **The guard** would live inside each client's PIOS, because each client has its own sources. It compares what a source published with what was saved and with what the client sees, recovers what it can, marks only the affected topic, and always reports. When the same mistake repeats, it reports the pattern.
- **The drill** runs only inside Codara, on saved copies of public sources. It tests the reader first: a corrected reader must save every notice of the formats that failed before. Then it breaks a copy on purpose to prove that the guard notices.

A person with no technical background must understand the whole process by looking at the screen.

## Rules that never change

1. **Public information only.** Nothing behind a login. No passwords, keys or tokens in the code, the history or the deployed app.
2. **Nothing goes out to real people.** Reports are drafts shown on the screen. No email, Slack or GitHub messages.
3. **Be honest on the page.** Say that this is a small imitation, not the real PIOS, and that the clients are invented. Label every invented item "invented example". Show the source and date of the real data.
4. **Never show "nothing new" when the truth is "we could not read everything".**
5. **The guard must not know what the breaker did.** `src/engine/guard.ts` never imports `breaker.ts` and never receives the name of the fault. A test checks this.
6. **The screen never invents a result.** Every number and state comes from the engine's trace. No hard-coded 81, 30 or 51 in components.
7. **No client's information is shown to another client.** Only the type of failure is shared.
8. **The gazette and its notices are real.** The reader that loses them is ours, written with a common mistake. The PIOSs that report them are invented examples, and the screen says so. Two invented clients can read the same gazette, so their guards report the same failure. Show it as one pattern, with how many PIOSs reported it. Never say "live" when it is a copy, and never show a notice that names a person.

## Stack

| Part | Choice |
|---|---|
| App | Next.js 16 (App Router), React, TypeScript in strict mode |
| Tests | Vitest |
| Styles | CSS Modules and CSS variables. No component library |
| Motion | CSS and the Web Animations API. No animation library |
| Font | `@fontsource-variable/inter`, served by the app |
| Package manager | npm, with `package-lock.json` committed |
| Node | 22, fixed in `engines` |
| Hosting | Codara Cloud |

The page has no database, no accounts and no saved state on the server, except the last answer of the gazette. `@electric-sql/pglite` is only for the tests of `db/`. Two people can open the demo at once without affecting each other. Ask Sebastian before adding any dependency.

## Commands

```bash
npm run dev        # local app
npm test           # all tests, without internet
npm run drill      # the drill in the terminal: the reader, and then the guard. Exits with an error if a test fails
npm run verify:model  # checks the model of the design with TLC. Needs Docker
npm run build      # must pass before every push
npm start          # production server. Reads the PORT variable
```

## Structure

```
data/contracts.json      real public contracts, saved copy
data/examples.json       invented article and post
data/gazette.json        invented gazette, only for the drill of the guard
data/week.json           a week of the real gazette, saved copy. The drill gives it to the reader
src/engine/types.ts      shared types
src/engine/reader.ts     brings the contracts in
src/engine/breaker.ts    damages a copy, only for the demo and the drill
src/engine/guard.ts      compares, recovers, marks
src/engine/matchGuard.ts  compares what the client sees with the source, and finds mistakes that repeat
src/engine/audit.ts      the audit record: window, completeness and gate
src/engine/fingerprint.ts  the SHA-256 of a text. Only on the server
src/engine/signal.ts     what a gap does to an alert that counts
src/engine/schedule.ts   when to go back to a text, and how much work that is
src/engine/campaign.ts   one fault in every possible place, and the false alarms
src/engine/concepts.ts   the engineering concepts, each with its public source
src/engine/report.ts     what the client sees and what the team receives
src/engine/run.ts        joins the parts and returns a trace
src/engine/story.ts      turns the trace into scenes for the screen
src/engine/matchStory.ts     the same, for what the client sees
src/engine/documentStory.ts  the same, for the article and the post
src/engine/howItWorks.ts the short technical note of each scene
src/engine/gazetteReader.ts  a simple reader of the official gazette, with a common mistake and its two corrections
src/engine/gazetteGuard.ts   finds what that reader lost
src/engine/week.ts       a week of the gazette in several PIOSs, and the pattern of their reports
src/engine/weekStory.ts  turns that week into scenes
src/engine/weekMap.ts    what each stop of the map shows, and what travels between them
src/engine/gazetteShapes.ts  small invented files, one for each shape of the gazette, for the page and the drill
src/app/gazette.ts       downloads the gazette. The only file that uses the internet
src/app/plays.ts         runs every story without the guard and with it, for each client
src/app/realCode.ts      reads real code from its files, to show it on the page
src/engine/format.ts     writes dates and amounts
src/engine/drill.ts      runs every rehearsal, in two groups: the reader and the guard
scripts/drill.mjs        the drill in the terminal
db/                      the same audit in PostgreSQL, and the test that both agree
verification/            the model of the design in TLA+, with planted mistakes
.codara/verify.json      tells Codara Studio when to run the drill
src/app/                 pages and API routes
src/components/          the visual parts
src/components/Tool.tsx  introduces the tool, for each client and for the team
src/components/ToolDetail.tsx  how the guard finds and solves each problem
src/components/DrillStack.tsx  how the drill tests the reader, with links to the real files
src/components/Pipeline.tsx  the way through PIOS, and what is supposed
src/components/MeetClient.tsx  presents the client, its goal and the task of PIOS
src/components/Week.tsx      one week at Codara, live or with the saved copy
src/components/WeekMap.tsx   the map of the week, and the reader that a person presses
src/components/Packets.tsx   the squares that travel between the stops of a map
src/components/Lanes.tsx     what the reader does with each shape of the gazette
src/components/DrillLab.tsx  the drill of the reader, as a step of the week
src/components/GuardDrill.tsx  a step of the week: why the guard needs its own drill, and that drill
src/components/DrillResults.tsx  runs one group of the drill and shows its results, for the two drills above
src/components/Route.tsx     where each step of a story happens, and the gate
src/components/fly.ts        the movements: squares that travel, and parts that fade
src/components/Engineering.tsx  the last part: what really runs, how it would fit in PIOS, the limits and the next steps
src/components/Growth.tsx    four next steps, and the part that each one starts from
src/components/questions.ts  the four questions, and the real case behind each one, with its source
design/reference.html    early sketch of the page. docs/DESIGN.md wins
```

The engine is plain TypeScript. It must not import React or Next.js, so that it could move into another product without this website.

## How the engine works

`POST /api/run` receives `{ client, fault, guardOn }`, runs the engine and returns a trace. The page does not call it: it has every trace from the start, so that the story never waits. `POST /api/drill` receives `{ reader, guardOn }`, where the reader is `corrected` or `once-corrected`, and returns `{ reader, guard }`: the two groups of rehearsals, each one with its checks. The campaign runs only in the terminal and in the tests. Validate the input and answer 400 to anything unknown. `GET /api/week` reads the last seven days of the gazette, and answers "no answer" if one of them cannot be read. The server remembers the answer for one hour.

A **trace** is an ordered list of what happened. The screen only plays it.

```ts
type ClientId = 'construction' | 'software'
type Fault = 'none' | 'lose-pages' | 'empty-answer' | 'repeated-page' | 'swapped-dates' | 'changed-article' | 'deleted-post'
type Certainty = 'confirmed' | 'suspected'

type TraceStep =
  | { kind: 'published'; ids: string[] }
  | { kind: 'read'; page: number; ids: string[] }
  | { kind: 'stopped'; page: number }
  | { kind: 'compared'; published: number; saved: number; missing: string[] }
  | { kind: 'recovered'; page: number; ids: string[] }
  | { kind: 'held'; ids: string[] }
  | { kind: 'audited'; audit: Audit }
  | { kind: 'shown'; contracts: ShownContract[] }
  | { kind: 'differs'; checked: number; differences: Difference[] }
  | { kind: 'pattern'; fact: Fact; how: string; ids: string[] }
  | { kind: 'corrected'; ids: string[] }
  | { kind: 'visited'; saved: Document; original: Document | null }
  | { kind: 'fingerprinted'; saved: string; original: string }
  | { kind: 'changed'; before: string[]; after: string[] }
  | { kind: 'gone' }
  | { kind: 'marked'; topic: string; state: TopicState }
  | { kind: 'reported'; report: TeamReport }
```

Add step kinds when a new fault needs them. Discuss the change first.

### How the guard finds a gap in a list with pages

1. It keeps a **bookmark**: the newest update saved before this reading.
2. It walks the list from the newest page towards older ones until it reaches the bookmark.
3. It ignores what was published after the reading began: that belongs to the next one. Then it compares the unique ids it saw with the ids that were saved.
4. If ids are missing and the original is available, it recovers them and **counts again**.
5. If something is still missing, the topic stays "updating" or becomes "incomplete". It never says "complete".
6. It always writes an audit. If something was wrong, it also writes a report, even if everything was recovered.
7. The gate opens, and the bookmark can move, only if nothing is missing or repeated.

If the first page is empty and the bookmark was not reached, the answer is "nothing arrived", not "nothing happened".

### What each finding does

| Finding | Alerts | Screen for the client | For the team |
|---|---|---|---|
| Missing | Go out, but silence is not trusted | "updating" | A repair |
| Repeated | Wait for a person | "being checked" | A repair |
| Changed | Marked, with old and new text | "the original changed" | A note |
| Gone | Keep the saved copy | "no longer online" | A note |
| Not as the source says | Wait until it is corrected | "corrected", with how many were wrong | A repair |
| Recovered late | Go out, marked late | "complete", with "arrived late" | A repair |

A note says that there is nothing to correct in the code, and that many together may have a cause.

### What the guard cannot catch

A source nobody connected. Information that is complete but false. Sources without a list, where it can only suspect. A change that appears and disappears between two visits. The page must show this list.

## Data

Read `data/README.md`. Tests may check the numbers of the saved copy (81 open construction contracts, 30 on page 1). The engine and the components must work with any other copy.

## How we work

Sebastian reviews every change and must be able to explain every line.

1. Work on **one step** of `docs/PLAN.md` at a time. Do not start the next one without his yes.
2. Before coding, explain the step in plain words: what changes, in which files, and why.
3. Write the test first. Run it and show that it **fails** for the right reason.
4. Write the simplest code that passes. Prefer clear code over clever code.
5. Break the code on purpose once, show that the test notices, and undo it.
6. Suggest a row for `docs/DECISIONS.md` when something is decided: the decision and its reason. Never invent one.
7. Keep the documents concise and linear. They describe the final product, and not the attempts, the changes of mind or the questions on the way.
8. One change per commit, titled `feat:`, `fix:`, `test:`, `docs:` or `chore:`. Never commit, push or deploy without his yes.

If a test cannot pass, say so. Never weaken a test or hide an error to make it green.

## Comments in the code

- Start each file with one or two lines: what it does, and what it must not do.
- Comment **why**, not what. The code already says what.
- One short sentence in plain English, above the line it explains.
- Give every exported function a one-line description.
- Delete a comment when it stops being true.

```ts
// Stop at the bookmark: everything older was saved in an earlier reading.
if (page.newest <= bookmark) break
```

Commit messages also explain why, in one or two sentences under the title.

## Writing

Plain English, short sentences, sentence case. Say "live", not "real time". Do not use the long dash. Name things as a client would: "Public contracts: updating", never "sync error 502".

## Private notes

`private/` and PDF files are ignored by Git. You may read them for context. Never copy their content into a public file, a commit message or the page.
