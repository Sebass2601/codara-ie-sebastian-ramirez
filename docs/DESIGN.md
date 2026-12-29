# Design

Open `design/reference.html` in a browser first. It shows the layout, the movement and the words. Its colours and font are the first version: this file is newer and wins. It is a **reference, not the app**: its story is written by hand, while the app must play the engine's trace.

## The one idea

**One square is one real contract, and it is always the same square.**

You see it in the public list, you see it travel, and you see where it ends. When 51 squares do not arrive, nobody needs a chart to understand it. Everything else on the page stays quiet.

The look follows Codara's public website, so that the demo feels at home next to PIOS: a lot of white, a soft teal mist, large and light headlines, thin lines and small status pills. The squares are our own idea, and they are the only strong element on the page.

## Three screens

| Screen | Question it answers | Main action |
|---|---|---|
| **Follow a reading** | What happens to the information, step by step? | Play, Next, Back, guard on or off |
| **Drill lab** | How do we know that the guard still works? | Run the drills, guard on or off |
| **Check a real source** | Does a simple reader lose anything in a real source today? | Choose a day and check it |

"Follow a reading" opens first. The reviewers may open the link alone, without anyone explaining it, so the headline of each step must tell the story by itself.

## The story, step by step

1. The contracts are open in the public list.
2. The reader stops after the first page.
3. PIOS shows 30, and **nothing looks wrong**. Do not hint at the problem on the client's screen. That is the point.
4. The guard compares, and the missing squares appear as empty orange outlines.
5. It goes back and brings them. They travel in green.
6. The client gets a calm answer, and the team gets a report. It says what did not arrive, and does not guess why.

With the guard off, the story ends at step 3: "Without the guard, the client decides with 30 of 81."

## Light and dark have a meaning

- **Light** surfaces are what a client can see.
- **Dark** surfaces are inside Codara: the report, the team and the drill.

Never use a dark surface for something the client sees. Dark surfaces use deep teal.

## Colours

| Name | Value | Meaning |
|---|---|---|
| White | `#FFFFFF` | Page background |
| Mist | `#D4EDEA`, `#F3FAF9` | The panel, and the soft background |
| Line | ink at 10% and 22% | Lines at rest |
| Ink | `#0A0A0A` | Text |
| Soft ink | `#525252` | Secondary text |
| Teal | `#237069` | Arrived normally, and links |
| Bright teal | `#2AA298` | Recovered, or complete |
| Deep teal | `#164D48` | Codara's surfaces |
| Orange | `#B85C00` on `#FBE7CF` | Missing, or being checked |

On deep teal use `#8FD8D0`, `#FFB765` and `#FFFFFF` for arrived, missing and recovered. In the drill, the first two mean passed and failed. On dark surfaces, use violet `#D0ADEE` only for repeated or changed items.

**Orange is for shapes and borders, never for words.** On its soft background it reaches only 3.8 to 1, and text needs 4.5. Bright teal is also only for shapes, and it needs the deep teal border because it is faint on the mist. Write the words in ink.

**Never rely on colour alone.** Missing squares are hollow, recovered ones are solid with a deep teal border, and every state has a word and an icon.

## Type

One family, **Inter**, the same one that Codara's website uses. It is served by the app.

- Headline: 450, 25 to 46 px, very tight spacing.
- Section title: 500, 28 px.
- Big count: 500, 64 px, with digits of equal width.
- Description below the headline: 450, 20 px, in the main text colour.
- Technical note: 16 px with a teal title, to the right of the headline. On a phone it goes after the panel.
- In the real check, a square is one notice. Solid teal: found by the simple reader. Hollow orange: found only by the guard.
- Text: 400, 17 px. Nothing smaller than 14 px.

## Movement

- A saved text travels from the original to PIOS in the same way, behind the guard.
- Squares move only when a person presses something, or while the story is playing.
- A square leaves its place in the list, passes the reader and the guard, and lands in PIOS. About 1.5 seconds, with a short delay between squares.
- The count goes up as squares land. It never jumps ahead of them.
- Stop or restart cleanly if someone presses quickly.
- With "reduce motion" active, show each final state at once.

## Quality checks for every screen

- Works at 390 px and at 1360 px, without sideways scrolling of the page. A wide diagram may scroll inside its own box.
- The full panel and the headline are visible together on a normal laptop.
- On a phone, the headline stays at the top and the buttons at the bottom while the panel is on the screen.
- Everything works with the keyboard, and the focus is visible.
- Step changes are announced to screen readers.
- Text contrast is at least 4.5 to 1.
- In two versions of a text, the words "Old" and "New" say which is which. The colour only helps.
- Selecting a square shows its title, public body, amount, deadline and official link.

## Avoid

Cards inside cards, any gradient other than the one teal mist, decorative icons, labels in capitals above headings, loading spinners for work that takes milliseconds, and Codara's logo or drawings. The style is similar on purpose, so every page must say that this is Sebastian's demo and not an official Codara page.
