# Plan

One step at a time. Each step ends with something you can see or run. All the steps are done.

| Step | What exists at the end | It is done when |
|---|---|---|
| 1. Skeleton | Next.js app, Vitest, colours, font and a first page with real data | `npm test` and `npm run build` pass |
| 2. Reader and breaker | The contracts are read, and a copy can lose pages | Tests find 81 and 20 contracts, and 30 and 6 after losing two pages |
| 3. Guard and report | The gap is found, recovered and reported | 30 returns to 81. Without the guard, it stays at 30 without an error |
| 4. Publish | The page is live on Codara Cloud | The link opens without an account |
| 5. Changed and gone | An invented article and an invented post, with their two failures | Old and new text side by side, and "no longer online" |
| 6. What the client sees | The guard compares each fact on the screen with the source | 12 of 81 dates are wrong, and the report says that it is one mistake, 12 times |
| 7. Drill | Eight rehearsals on the page and in `npm run drill` | All pass with the guard. Without it, only "Break nothing" passes |
| 8. Story | Real cases, the tool, one client, and two acts: without the guard and with it | A person who knows nothing about it can explain it back |
| 9. The program behind it | Every step names its script and links to its code | A technical reader can go from any step to its file |
| 10. The engineering | An audit gate with a measured completeness, the same audit in PostgreSQL, a campaign of faults and a formal model | Both audits agree, no fault escapes, no healthy reading raises an alarm, and the model finds its four planted mistakes |
| 11. The visits | A plan that says when to go back to each text | The work of a day stops growing after 85 days, and a text is always checked before an alert uses it |

## Details

### Step 2
The breaker wraps a source and damages only what the **reader** receives. The guard later asks the original source again, as it would in real life.

### Step 3
The tests also check that the guard says nothing on a healthy reading, that it counts again after recovering, that a source which stays unavailable never becomes "complete", and that `guard.ts` does not import the breaker.

### Step 5
The article and the post are drafted with Claude, reviewed by Sebastian. Both carry the label "invented example". Real articles have usage rights, and real posts belong to real people.

### Step 7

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

`.codara/verify.json` asks Codara Studio to run the drill and the tests when the code changes. It follows the rules in their public code, but it has not been tried inside Studio.

## What a real PIOS would still need

- A part that downloads each live source, and a guard that waits for it.
- A timer that follows the plan of `src/engine/schedule.ts`.
- The tables of `db/schema.sql` in the database of each client, for the bookmarks and the audits.
- The open points at the end of [ENGINEERING.md](ENGINEERING.md), such as two updates in the same minute.
- A person at Codara who says how much of this PIOS already covers.

## Final check

- [ ] The link opens in a private window and on a phone
- [x] The page says: small imitation, invented clients, source and date of the data
- [x] The list of what the guard cannot catch is visible
- [x] No keys, private notes or PDF files in the repository or its history
- [x] The app is always on, and the "Service down" alert is active
- [x] `docs/DECISIONS.md` holds the final decisions, in order
- [ ] Sebastian can explain every file
