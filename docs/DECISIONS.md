# Decisions, mistakes and hours

One short entry when something is decided, rejected, measured or wrong. Newest at the bottom. Only things that really happened.

## 29 December 2026

**The guard recovers, it does not only warn.** The first design only told the team. Sebastian asked why it could not add what was missing. If the original is available, waiting makes no sense. It still reports, because the cause may still be there.

**One guard in each client's PIOS, one drill inside Codara.** Each client has its own sources, so each needs its own guard. The drill uses copies, so it never touches a client's system.

**Three questions instead of one source.** The first idea looked only at official gazettes. Now the guard asks: is anything missing, has it changed, does it still exist?

**Public contracts are the main example.** Measured: page 1 of the list shows 30 of the 81 open construction contracts in the first three pages.

**No database.** Nothing has to be remembered between visits, and two people can use the demo at the same time.

**Next.js, TypeScript and Vitest.** Sebastian already uses the first two in another project, so he can explain the code. The accounts, database and video storage of that project were left out, because this demo does not need them.

**The screen plays a trace.** The engine returns an ordered list of what happened, and the screen only shows it. The animation cannot show something the engine did not do.

**No live source in the main demo.** Measured: the same page of the list took 1.4 seconds once and 92 seconds another time. A saved copy always gives the same result.

**Correction.** We first thought that reading the list more often would avoid the gap. The list seems to be written about once a day, so what matters is reading all its pages.

**The look follows Codara's website.** Sebastian asked for it, to replace the railway panel style. The logo is not used, and the page says that it is not official.

**Orange is never used for words.** Measured: 3.8 to 1 on its soft background, and our rule asks for 4.5.

**TypeScript 6, not 7.** Next.js 16 uses version 6 by default and needs an extra setting for 7.

**Correction.** The first reader never stopped if a source repeated itself forever. A deliberate break showed it. Now it gives an error after 100 pages, because an error is better than a partial list that looks complete.

**The engine comes before publishing.** Sebastian asked if Codara Cloud could wait. The page will be published after step 4.

**The guard walks the list on its own.** It repeats a few lines of the reader on purpose, because shared code would share its mistakes.

**The report does not guess the cause.** It says what did not arrive and from which pages. Finding out why is the team's work.

**Publishing is a separate step from pushing.** Automatic publishing is off, so that a push cannot break the link while someone is looking at it.

**Measured on the live page:** visits take 0.3 to 0.7 seconds. The hosting adds a Cloudflare script that measures visits. It is not in our code.

**The report comes only at the end.** The visual reference showed parts of it earlier, but the engine writes it once, after recovering.

**Correction.** The first phone version was too tall: the buttons were out of view when the squares landed. Now the headline and the buttons stay on the screen.

**No answer is not the same as deleted.** The guard says "no longer online" only when the source clearly says that the text does not exist.

**The guard shows both texts and does not choose.** A person decides which one to trust.

**Correction.** No test noticed when the label "invented example" was removed. Now one does.

**Measured:** the guard switch took 0.3 to 0.7 seconds on the live page. Now it moves at once, and the story still waits for the engine.

**Every step explains how it works.** Sebastian did not want it to look like magic. The notes say "In a real PIOS" for anything that the demo does not do.

**The guard visits on a schedule, it does not watch all day.** The contract list seems to be written about once a day, so checking it constantly would not help.

**A real check, because a showcase was not enough.** Sebastian noticed that nothing was being done in reality. It replaces the animation of the whole system.

**The official gazette, and not the contract list.** Measured: the list did not finish in 50 seconds, and the gazette answers in about 3.

**Correction.** Claude first thought that the page of each contract could be read live, because it answered "200, all fine". The page really said "Request Rejected". A good code is not proof that the information arrived.

**A real failure became a drill.** The notice that arrives alone was found in the real gazette, and now it is the seventh rehearsal.

**The drill does not trust the guard's words.** It compares the result with the original and the damaged copy.

**Repeated contracts wait for a person.** The guard counts each one once, but it does not decide which copy is right.

**A guard that stops with an error counts as a failure.** The other rehearsals still run.

**Correction.** The drill list was light, which in our design means "the client sees this". The final check noticed it, and now it is dark.

**No reliability score.** A number like "87% reliable" would be invented. We only say whether completeness can be proven, and show the evidence.

**Correction.** No test noticed when client B opened with the first run of client A. Now one does.

## Hours

| Date | Work | Hours |
|---|---|---|
| | | |
