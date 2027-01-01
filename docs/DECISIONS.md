# Decisions

The decisions of this project and their reasons. Each section leads to the next.

## 1. The problem

| Decision | Why |
|---|---|
| Work on information that is incomplete, wrong, changed or gone | PIOS depends on information from outside. If it arrives wrong and no error appears, every alert after it is wrong too |
| Use public contracts as the main example | They are real, public and easy to count |

## 2. The tool

| Decision | Why |
|---|---|
| Ask four questions: missing, matching, changed, gone | Each one is a way in which saved information stops being true |
| One guard in each client's PIOS | Each client has its own sources, and no client may see the information of another |
| One drill, inside Codara | Someone has to check the guard, without touching a client's system |

## 3. The guard

| Decision | Why |
|---|---|
| It goes back to the source with its own code | Shared code would share its mistakes |
| Each reading has a window | The source keeps publishing. Without an end, every new contract would look like a lost one |
| It recovers, and still reports | The client should not wait, and the cause may still be there |
| It counts again after recovering | Trying is not proof that everything arrived |
| It never says "complete" without proof | If it cannot read far enough, the client sees "updating" or "incomplete" |
| A gate, and not only a warning | An alert that counts must not use a reading with a gap. An alert that the arrived items already justify still goes out |
| It measures completeness, and not reliability | "30 of 81 arrived" can be counted. "This source is 87% reliable" would be invented |
| It compares fingerprints before sentences | Two equal SHA-256 codes prove that a text did not change |
| A mistake of PIOS is a repair, and a change of the source is a note | If something is missing or does not match, the team corrects the code. If a text changed or is gone, PIOS did nothing wrong: the client must know first. The team still gets a note, because an alert may have used that text, and many changes together can mean that the reader is broken |
| It shows both texts and does not choose | When an original changes, a person decides which one to trust |
| No answer is not the same as deleted | It says "no longer online" only when the source clearly says so |
| Three equal mistakes make a pattern | Two can be chance. With three, the team should look for one cause |
| It does not guess the cause | It says what happened and where. The team finds out why |
| It visits a text less and less, and stops after 85 days | Daily visits forever would grow without end: with 1,000 new texts a day, 388,000 visits a day after one year, against 11,000 |
| It checks a text again before an alert uses it | This is when a change matters most, whatever the age of the text |

## 4. The proof

| Decision | Why |
|---|---|
| The drill tests the reader first | A fix changes the reader, and the guard has its own code |
| The drill shows what it expected and what it found | It compares with the original, and does not trust the words of the guard |
| One fault in every possible place | Eight chosen failures could be the easy ones. Healthy readings also count, to look for false alarms |
| A model of the design in TLA+ | Tests try some orders of events. The model tries all of them, for a few items |
| Mistakes put in on purpose | They prove that the tests and the model can fail |
| Each real failure becomes a new drill | The team corrects the cause, and the better PIOS goes to every client |

## 5. The page

| Decision | Why |
|---|---|
| Five parts: real cases, the tool, the story, a week at Codara, the engineering | The reader sees that the problem is real, then the solution, the work it makes possible, and why to trust it |
| The source and what is invented stay below every part | A reader who opens only one part must also know what is real |
| The story opens with the client, its goal and the task of PIOS | A loss only matters when the reader knows what is at stake |
| The week at Codara reads the real gazette live | It shows the daily work with a source that nobody prepared |
| A person presses the PIOS reader to begin the week | They see where the information comes from, and that a program has to bring it |
| The week first ends without any error | The loss appears only when the guard compares, as in real life |
| Each correction is tested inside Codara, with a copy of the week | A first correction can fail, and no client should live with it. The better reader goes out only when the guard finds nothing missing |
| The drill of the reader is a step of the week | It follows from the failure: once it is solved, it must not come back unseen |
| The drill of the guard comes next, before the better PIOS | The guard judges the correction, and a broken guard is silent |
| It keeps a copy for when the gazette is slow, and says so | A slow source must not stop the page, and a copy must never look live |
| Several PIOSs report the same failure, and none is named | One cause and one solution improve all of them, without showing one client to another |
| Only general laws are named as examples | Other notices of the gazette name people |
| Two acts: without the guard, and with it | The difference is clear |
| One client on the page, two in the tests | One is enough to follow the story. The second proves that the guard does not depend on one list, and that no contract crosses to another client |
| One square is one real thing | A gap can be seen without a chart |
| Nothing plays by itself | The reader sets the pace |
| Every step names its concept and its code | It is a real program, and a technical reader can check it |
| The engineering section shows what runs, and marks the rest as a proposal | PostgreSQL and TLA+ are in the repository, but they do not run on the page. They must not look as if they did |
| The screen only draws the trace of the engine | It cannot show something that the engine did not do |
| The story uses saved copies | The same copy always gives the same result |
| What is invented or supposed is marked | The reader must know what is real |
| The look follows Codara's website, without its logo | It feels at home next to PIOS, and the page says that it is not official |

## 6. The technology

| Decision | Why |
|---|---|
| TypeScript, Next.js and Vitest | One language for the guard, the page and the tests, and Sebastian can explain it |
| No AI inside the guard | With fixed rules, the same data always gives the same answer, and anyone can check why |
| The engine is separate from the page | It uses no other library, so it could move into another product |
| The demo has no database, and the design has one | The page has nothing to remember. A real PIOS would most probably keep the audit in PostgreSQL, so it is also written in SQL |
| "No open gate without proof" is a constraint of the database | A mistake in the program cannot break it |
| Publishing is a separate step from pushing | A push cannot break the link while someone is looking at it |
