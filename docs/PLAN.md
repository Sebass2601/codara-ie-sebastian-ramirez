# Plan

The steps of the project, in logical order. Each one builds on the one before. All of them are done.

| Step | Result | Proof |
|---|---|---|
| 1. Data | A saved copy of real public contracts, with its source and date | The counts come from a program: 81 construction contracts, 30 on page 1 |
| 2. Reader and breaker | A reader that goes page by page, and a breaker that damages a copy | After losing two pages, 30 of 81 arrive and no error appears |
| 3. Guard | It finds the gap, recovers it, counts again and reports | 30 returns to 81 |
| 4. Four questions | Is anything missing? Does it match the source? Has it changed? Does it still exist? | 12 wrong dates are reported as one mistake, 12 times |
| 5. Audit gate | A measured completeness, the same audit in PostgreSQL, and a plan of visits | Both audits agree, and the work of a day stops growing after 85 days |
| 6. Drill | Four rehearsals of the reader, eight of the guard, a campaign of faults and a model in TLA+ | The corrected reader passes and the first correction fails. 630 faults found, no false alarm, and the model finds its four planted mistakes |
| 7. Page | Real cases, the tool, the story, a week at Codara and the engineering, with the concept and the code of each step | Works at laptop and phone size, and with the keyboard |
| 8. Publication | The page is live on Codara Cloud | The link opens without an account |

The article and the post are drafted with Claude, reviewed by Sebastian. Both carry the label "invented example".

## The rehearsals

First the reader, before its correction goes to any client. Each file is a saved copy.

| What the reader gets | What it must do | With the first correction |
|---|---|---|
| Several notices, in a list | Save every notice | Passes |
| One notice, alone | Save it, even outside a list | Passes |
| One department, alone | Save its notices, one level deeper | Fails |
| A real week of the gazette | Save every notice that the guard counts | Fails |

Then the guard, with a copy broken on purpose.

| What we break | What the guard must do |
|---|---|
| Remove pages 2 and 3 | Find the gap, recover, report |
| Answer "all good" with an empty list | Say that nothing arrived, not that nothing happened |
| Send page 1 twice | Count each contract once and hold the false increase |
| Swap the day and the month of the deadlines | Show what the source says, and report the pattern |
| Change one sentence in an article | Show the old and the new version |
| Delete a post | Keep the copy and say that it is no longer online |
| Send a notice alone, not in a list | Find it anyway and report it |
| Break nothing | Stay silent |

## What comes next

These are the limitations of the demo, and the work of a future version.

| Limitation | What a real version needs | What is ready |
|---|---|---|
| **Live sources.** The story reads a saved copy, and only the gazette is live | A connection for each source, with waits, retries and limits | The week at Codara reads one live source, with a time limit and a saved copy. It does not retry |
| **Memory.** The demo saves nothing | A place for the bookmarks and the audits of each client | The tables in [schema.sql](../db/schema.sql) |
| **A scheduler.** Nothing starts the guard by itself | A timer that starts it at the right time | The plan of visits in [schedule.ts](../src/engine/schedule.ts) |
| **Patterns of changed texts.** The note asks a person to notice if many texts of a source change or disappear together | A count for each source, across clients | [week.ts](../src/engine/week.ts) already groups the reports of lost notices |
| **Scale.** It has been tested with about a hundred contracts | A test with thousands of sources | A calculation of the work, not a test |

With many clients, the team would also need one inbox that groups the reports of every PIOS. [week.ts](../src/engine/week.ts) already groups those of the week at Codara.

The open technical points are at the end of [ENGINEERING.md](ENGINEERING.md).
