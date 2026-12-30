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

**It visits on a schedule.** In a real PIOS, it would look at a text again every hour on the first day, then once a day. This is a proposal: the demo has no timer.

**No reliability score.** A number like "87% reliable" would be invented. The guard only says what it can prove, and shows the evidence.

## 4. How the team uses it

**The report leads to a better PIOS.** The team corrects the cause, so that the reader does not make the same mistake again. Then every client gets the better version.

**The drill proves the guard, check by check.** Each rehearsal shows what it expected and what it found. It compares the result with the original, and does not trust the words of the guard.

**Each real failure becomes a new drill.** This way, the guard is tested against what really happens.

## 5. How the page tells it

**The story comes first.** Real cases, the tool, a client to choose, and then its screen. Everything else on the page supports that path.

**Two acts.** First without the guard, until the damage is done. Then with it, so that the difference is clear.

**The reader sets the pace.** Nothing plays by itself. There is only Next and Back.

**Every step names its script.** This is a real program, not an animation. Each step says how it works and links to its code.

**The screen plays a trace.** The engine returns an ordered list of what happened, and the page only draws it. It cannot show something that the engine did not do.

**Saved copies, not live sources.** The same copy always gives the same result, and the page says that it is a copy.

**Honest labels.** The page says that this is a small imitation, that the clients are invented, and what the guard cannot catch.

**The look follows Codara's website.** The logo is not used, and the page says that it is not official.

## 6. The technology

**TypeScript, Next.js and Vitest.** Sebastian already uses the first two in another project, so he can explain the code.

**No AI inside the guard.** It follows fixed rules, so the same data always gives the same answer, and anyone can check why.

**The engine is separate from the page.** It uses no other library, so it could move into another product.

**No database.** Nothing has to be remembered between visits, and two people can use the demo at the same time.

**Publishing is a separate step from pushing.** A push cannot break the link while someone is looking at it.
