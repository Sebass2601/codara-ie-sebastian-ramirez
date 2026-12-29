# Design

Open `design/reference.html` in a browser first. It shows the look, the movement and the words. It is a **reference, not the app**: its story is written by hand, while the app must play the engine's trace.

## The one idea

**One square is one real contract, and it is always the same square.**

You see it in the public list, you see it travel, and you see where it ends. When 51 squares do not arrive, nobody needs a chart to understand it. Everything else on the page stays quiet.

The look comes from the control panels of old railway signal boxes: a pale enamel board, thick lines and small lamps that show what is where.

## Three screens

| Screen | Question it answers | Main action |
|---|---|---|
| **Follow a reading** | What happens to the information, step by step? | Play, Next, Back, guard on or off |
| **Drill lab** | How do we know that the guard still works? | Run the drills, guard on or off |
| **Whole system** | How do three clients and Codara fit together? | Follow one failure |

"Follow a reading" opens first. Jorge and Etienne may open the link alone, without anyone explaining it, so the headline of each step must tell the story by itself.

## The story, step by step

1. The contracts are open in the public list.
2. The reader stops after the first page.
3. PIOS shows 30, and **nothing looks wrong**. Do not hint at the problem on the client's screen. That is the point.
4. The guard compares, and the missing squares appear as empty orange outlines.
5. It goes back and brings them. They travel in green.
6. The client gets a calm answer, and the team gets the cause.

With the guard off, the story ends at step 3: "Without the guard, the client decides with 30 of 81."

## Light and dark have a meaning

- **Light** surfaces are what a client can see.
- **Dark** surfaces are inside Codara: the report, the team and the drill.

Never use a dark surface for something the client sees.

## Colours

| Name | Value | Meaning |
|---|---|---|
| Paper | `#F7F9F8` | Page background |
| Enamel | `#DCE6E1` | The panel |
| Enamel line | `#C9D7D0` | Lines at rest |
| Ink | `#10302C` | Text, and Codara's surfaces |
| Soft ink | `#47635D` | Secondary text |
| Blue | `#1F55D6` | Arrived normally |
| Orange | `#B85C00` on `#FBE7CF` | Missing, or being checked |
| Green | `#08744E` on `#D3EFE2` | Recovered, or complete |

On dark surfaces use `#6E9BFF`, `#FFB765` and `#5FD3A2`. Use violet `#C9A2EA` only for repeated or changed items.

**Never rely on colour alone.** Missing squares are hollow, recovered ones are solid, and every state has a word and an icon.

## Type

One family, **Overpass**. It comes from road sign lettering, made to be read quickly.

- Headline: 800, 28 to 46 px, tight spacing, at most 24 characters a line.
- Big count: 800, 64 px, with digits of equal width.
- Text: 400, 17 px. Nothing smaller than 14 px.

## Movement

- Squares move only when a person presses something, or while the story is playing.
- A square leaves its place in the list, passes the reader and the guard, and lands in PIOS. About 1.5 seconds, with a short delay between squares.
- The count goes up as squares land. It never jumps ahead of them.
- Stop or restart cleanly if someone presses quickly.
- With "reduce motion" active, show each final state at once.

## Quality checks for every screen

- Works at 390 px and at 1360 px, without sideways scrolling of the page. A wide diagram may scroll inside its own box.
- The full panel and the headline are visible together on a normal laptop.
- Everything works with the keyboard, and the focus is visible.
- Step changes are announced to screen readers.
- Text contrast is at least 4.5 to 1.
- Selecting a square shows its title, public body, amount, deadline and official link.

## Avoid

Cards inside cards, gradients, decorative icons, labels in capitals above headings, loading spinners for work that takes milliseconds, and any use of Codara's logo or brand. This is Sebastian's demo, not an official Codara page.
