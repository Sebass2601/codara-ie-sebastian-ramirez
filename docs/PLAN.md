# Plan

One step at a time. Each step ends with something you can see or run. The demo can be submitted after step 5.

| Step | What exists at the end | You are done when |
|---|---|---|
| 1. Skeleton | Next.js app, Vitest, colours, font and an almost empty page | `npm test` and `npm run build` pass |
| 2. First publish | The empty page is live on Codara Cloud | The link opens on a phone, in a private window |
| 3. Reader and breaker | The contracts are read, and a copy can lose pages | Tests find 81 and 20 contracts, and 30 and 6 after losing two pages |
| 4. Guard and report | The gap is found, recovered and reported | 30 returns to 81. With the guard off, it stays at 30 without an error |
| 5. Follow a reading | The full story on the screen, played from the trace | A person who knows nothing about it can explain it back. **Good enough to submit** |
| 6. Changed and gone | Invented article and post, with their two faults | Old and new text side by side, and "no longer online" |
| 7. Check a real source | Choose a day, and the guard checks the official gazette live | The missing notices appear with their official links. A gazette that does not answer never looks like good news |
| 8. Drill lab | Seven rehearsals on the screen and in `npm run drill` | All pass with the guard on. With it off, only "Break nothing" passes |
| 9. Final check | Limits, sources, README, phone and keyboard | The list below is complete |

## Details

### Step 3
The breaker wraps a source and damages only what the **reader** receives. The guard later asks the original source again, as it would in real life.

### Step 4
Also test that the guard says nothing on a healthy reading, that it counts again after recovering, that a source which stays unavailable never becomes "complete", and that `guard.ts` does not import the breaker.

### Step 6
The article and the post are drafted with Claude, reviewed by Sebastian. Both carry the label "invented example". Real articles have usage rights, and real posts belong to real people.

### Step 7
It replaces the animation of the whole system, which was one more demonstration. The gazette sends a part alone when it has a single element, and a simple reader that expects lists loses it. The three situations still use saved copies, so they always work.

### Step 8
An eighth rehearsal came later, with the fourth question.

| What we break | What the guard must do |
|---|---|
| Remove pages 2 and 3 | Find the gap, recover, report |
| Answer "all good" with an empty list | Say that nothing arrived, not that nothing happened |
| Send page 1 twice | Count each contract once and hold the false increase |
| Change one sentence in an article | Show the old and the new version |
| Delete a post | Keep the copy and say that it is no longer online |
| Swap the day and the month of the deadlines | Show what the source says, and report the pattern |
| Send a notice alone, not in a list | Find it anyway and report it. This failure comes from the real gazette |
| Break nothing | Stay silent |

Add `.codara/verify.json` so that Codara Studio could run the drill when the engine changes. Check its format against the public `codara-studio` repository, and test it before mentioning it.

### Extra, only with time left
- [x] A second client on the same screen. Each client sees only its own contracts
- [x] A fourth question: does the client see what the source says? With the pattern reported to the team
- [x] A story in two acts, with real cases first and the two results at the end
- [x] The live check of the real gazette leaves the page, so that nothing competes with the story
- [ ] Mexico's evening edition

Tried and removed: a searcher of real public sources. It answered another question, and it was never published. The live check of step 7 was published and later removed. Its failure stays as a drill.

## Final check

- [ ] The link opens in a private window and on a phone
- [x] The page says: small imitation, invented clients, source and date of the data
- [x] The list of what the guard cannot catch is visible
- [x] No keys, private notes or PDF files in the repository or its history
- [x] The app is always on, and the "Service down" alert is active
- [ ] Sebastian can explain every file
- [x] `docs/DECISIONS.md` holds the final decisions, in order

## First message for Claude Code

> Read CLAUDE.md, docs/DESIGN.md, docs/PLAN.md and data/README.md, and look at design/reference.html. Then explain step 1 in plain words: what you will create, in which files, and why. Wait for my yes before writing code.
