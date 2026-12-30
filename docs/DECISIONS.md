# Decisions

The final decisions of this project, in the order of the reasoning: each one leads to the next.

## 1. The problem

**A client may decide on information that is incomplete, wrong, changed or gone, and nobody knows.** PIOS depends on information that arrives from outside. If it arrives wrong and no error appears, every alert after it is wrong too.

**Public contracts are the main example.** They are real, public and easy to count. Page 1 of the list shows 30 of the 81 open construction contracts in the first three pages, and nothing looks wrong.

## 2. The tool

**Four questions.** Is anything missing? Does it match the source? Has it changed? Does it still exist? Each one is a way in which saved information stops being true.

**A guard in each client's PIOS.** Each client has its own sources, so each one needs its own guard. No client's information is shown to another client.

**A drill inside Codara.** Someone has to check the guard. The drill breaks saved copies on purpose, so it never touches a client's system.

## 3. How the guard works

**It goes back to the source with its own code.** It does not reuse the code of the reader, because shared code would share its mistakes.

**It recovers, and it still reports.** If the original is available, there is no reason to wait. The team gets a report anyway, because the cause may still be there.

**It counts again after recovering.** Trying is not proof that everything arrived.

**It never says "complete" without proof.** If it cannot read far enough, the client sees "updating" or "incomplete".

**No answer is not the same as deleted.** It says "no longer online" only when the source clearly says that the text does not exist.

**It shows both texts and does not choose.** When an original changes, a person decides which text to trust. Repeated contracts also wait for a person.

**Three equal mistakes make a pattern.** Two can be chance. With three, the team should look for one cause.

**It does not guess the cause.** The report says what happened and where. Finding out why is the team's work.

**It visits a text less and less, and then stops.** After 1 hour, and then twice as long each time, for 85 days. That is 11 visits for each text. Visiting every text once a day forever would grow without end: with 1,000 new texts a day, 388,000 visits a day after one year, against 11,000. This is a proposal: the demo has no timer.

**It checks an old text before an alert uses it.** This is when a change matters most, and it covers the texts that the plan no longer visits.

**Each reading has a window.** The source keeps publishing while PIOS reads. Without an end for the window, every new contract would look like a lost one.

**Completeness is measured, and reliability is not.** "30 of 81 arrived" can be counted. "This source is 87% reliable" would be invented. If the total is unknown, the guard gives no percentage.

**A gate, and not only a warning.** A reading feeds the alerts that count only after its audit. Alerts that the arrived items already justify go out, because a gap can only hide more.

**A fingerprint before the sentences.** Two equal SHA-256 codes prove that a text did not change. The guard looks for the sentences only when they differ.

## 4. How the team uses it

**The report leads to a better PIOS.** The team corrects the cause, so that the reader does not make the same mistake again. Then every client gets the better version.

**The drill proves the guard, check by check.** Each rehearsal shows what it expected and what it found. It compares the result with the original, and does not trust the words of the guard.

**Then one fault in every possible place.** Eight chosen failures could be the easy ones. The campaign breaks each contract, page, fact and sentence, and also counts false alarms in healthy readings.

**Each real failure becomes a new drill.** This way, the guard is tested against what really happens.

## 5. How the page tells it

**The story comes first.** Real cases, the tool, and then the screen of one client. Everything else on the page supports that path.

**One client on the page, two in the tests.** A second client showed the same four stories with other contracts, so it added a choice and no new idea. It stays in the program, the tests and the fault campaign, to prove that the guard does not depend on one list and that no contract crosses from one client to another.

**Two acts.** First without the guard, until the damage is done. Then with it, so that the difference is clear.

**The reader sets the pace.** Nothing plays by itself. There is only Next and Back.

**Every step names its concept and its script.** This is a real program, not an animation. Each step says how it works, how engineers call it, and links to its code.

**What is supposed is marked.** The drawing of PIOS says which parts Codara has published, which one we suppose and which one we add.

**The screen plays a trace.** The engine returns an ordered list of what happened, and the page only draws it. It cannot show something that the engine did not do.

**Saved copies, not live sources.** The same copy always gives the same result, and the page says that it is a copy.

**Honest labels.** The page says that this is a small imitation, that the client is invented, and what the guard cannot catch.

**The look follows Codara's website.** The logo is not used, and the page says that it is not official.

## 6. The technology

**TypeScript, Next.js and Vitest.** Sebastian already uses the first two in another project, so he can explain the code.

**No AI inside the guard.** It follows fixed rules, so the same data always gives the same answer, and anyone can check why.

**The engine is separate from the page.** It uses no other library, so it could move into another product.

**The demo has no database.** Nothing has to be remembered between visits, and two people can use it at the same time.

**The design has one, in PostgreSQL.** The audit is also written in SQL, because that is where a real PIOS would most probably keep it. The tests run it in a real PostgreSQL and compare both answers. The rule "no open gate without proof" is a constraint, so a mistake in the program cannot break it.

**A formal model of the design, in TLA+.** Tests try some orders of events. The model tries all of them, for a few items. Codara already uses the same tool with Codara Studio. Four planted mistakes prove that the model can fail.

**Publishing is a separate step from pushing.** A push cannot break the link while someone is looking at it.
