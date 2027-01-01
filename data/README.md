# Data

`contracts.json` is a saved copy of **real public contracts** from Spain.

- **Source:** Plataforma de Contratación del Sector Público, open data feed. No login is needed.
- **List written:** 28 December 2026 at 20:13, Madrid time. **Copied:** 29 December 2026.
- **All times** in the file are Madrid time.

## What it contains

The list holds updates of every kind and every sector, newest first, in pages.

| Page | All updates | Period covered on 28 December | Open construction | Open software and IT |
|---|---|---|---|---|
| 1 | 384 | 14:13 to 20:03 | 30 | 6 |
| 2 | 498 | 12:37 to 14:13 | 22 | 10 |
| 3 | 499 | 10:57 to 12:37 | 29 | 4 |
| **Total** | **1,381** | | **81** | **20** |

The file keeps only the 101 contracts in the last two columns. It does not include the other updates. Page 4 appears only as the point where this demo's bookmark sits.

- **Open** means the official status `PUB` (open to offers).
- **Construction** is every category code starting with 45. **Software and IT** is every code starting with 48 or 72.
- `amountEur` is the official amount before tax.
- `title` and `body` are shortened when they end in "…". The link in `url` leads to the full contract.

## Things to know

- **Three of the 101 contracts are marked open although their deadline had already passed** when the list was written: `21007926`, `21062317` and `21035366`. The copy keeps them because that is what the source said.
- On 29 December at 20:27, the newest list was still the one written on 28 December at 20:13. So this list seems to be written about once a day. Reading it more often does not help. Reading **all its pages** does.
- This is one list from one day, in Christmas week. Do not present it as an average.

## Invented examples

`examples.json` holds one article, in two versions, and one post. **Everything in it is invented:** the town, the mayor, the association and the contract. The two versions differ in one sentence, the deadline. On the screen, both always carry the label "invented example".

`gazette.json` is an invented gazette with six notices, in the same format as the real one. Only the drill uses it, to test the guard.

## A week of the official gazette

`week.json` is a saved copy of the **real** summaries of the BOE, the official gazette of Spain, from 24 to 30 December 2026. It was read on 30 December 2026 at 19:21, from its [open data](https://www.boe.es/datosabiertos/). There was no gazette on Sunday 27.

- The page reads the last seven days live, and uses this copy only when the gazette does not answer in time.
- The drill always uses this copy, to test the reader.
- The copy keeps the structure, the ids and the links. It keeps only the titles of general laws, because other notices name people.
- It holds 1,292 notices. Our simple reader loses 231 of them, and 26 after its first correction.
