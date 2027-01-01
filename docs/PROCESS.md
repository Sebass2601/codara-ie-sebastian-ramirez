# How this project was made

**Who does what:** Sebastian chooses the problem, takes the decisions and reviews the work. Claude researches, measures, drafts and writes code with Sebastian.

## 1. The path

```mermaid
flowchart LR
  A[Study] --> B[Measure] --> C[Choose] --> D[Build] --> E[Prove] --> F[Explain]
```

| Phase | What was done | What came out of it |
|---|---|---|
| Study | Read Codara's public pages and public code | PIOS depends on information that arrives from outside |
| Measure | Counted the contracts on each page of a real public list | A program that reads only the first page sees 30 of 81, and no error appears |
| Choose | Looked for real cases of each failure | One problem: the information may be incomplete, wrong, changed or gone, and nobody knows |
| Build | Wrote a guard with concepts from standards, books and similar systems | An audit gate that would fit in PIOS |
| Prove | Broke copies on purpose, and checked the design with a model | Every fault that we made is found, with no false alarm |
| Explain | Told it as a story, with the concept and the code behind each step | One page for people with and without a technical background |

## 2. The method of each step

1. **Explain** the step in plain words.
2. **Write the test first**, and see it fail for the right reason.
3. **Write the simplest code** that passes.
4. **Break the code on purpose**, to prove that the tests notice.
5. **Look at the screen** at laptop and phone size.
6. **Review:** Sebastian approves the result.

## 3. How it was checked

| What | How |
|---|---|
| The data | A checksum: the saved copy is equal to the extracted original |
| The counts | A program counts them from the official list |
| The real cases and the concepts | Each one was read in its source, which is linked next to it |
| The code | More than 300 tests, which run without internet |
| The corrected reader | The drill gives it the formats that failed before and a real week. The first correction must fail |
| The drill itself | The corrected reader was broken on purpose. The tests of the guard still passed, 8 of 8, and the tests of the reader failed. So a drill of the guard is not enough, and both always run |
| The SQL | The tests run it in PGlite. A normal PostgreSQL 17 server also accepts it |
| The design | TLC, the tool of TLA+. The design passes, and each planted mistake breaks its rule |
| The page | Chrome at laptop and phone size, with the keyboard and with "reduce motion" |
