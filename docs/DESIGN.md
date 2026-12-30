# Design

Open `design/reference.html` in a browser first. It shows the layout, the movement and the words. Its colours and font are the first version: this file is newer and wins. It is a **reference, not the app**: its story is written by hand, while the app must play the engine's trace.

## The one idea

**One square is one real contract, and it is always the same square.**

You see it in the public list, you see it travel, and you see where it ends. When 51 squares do not arrive, nobody needs a chart to understand it. Everything else on the page stays quiet.

The look follows Codara's public website, so that the demo feels at home next to PIOS: a lot of white, a soft teal mist, large and light headlines, thin lines and small status pills. The squares are our own idea, and they are the only strong element on the page.

## The page

| Part | Question it answers | Main action |
|---|---|---|
| **1. Real cases** | Does this really happen? | Next, Back, or skip to the story |
| **2. The tool** | What does it do, for the client and for the team? The first page draws the way through PIOS, with the gate that the guard adds. A second page says that a real program does the work: its technology, and the concept and the script of each step | Next |
| **3. The story** | Who decides with this information, and what happens to them, without the guard and with it? | Turn the guard on |
| **Why a gap matters: PIOS can miss an alert** | Why does a gap matter? | Move the control |
| **Thousands of texts** | Can this work at a large scale? | Move the days |
| **Drill lab** | How do we know that the guard still works? | Run the drills, guard on or off |
| **The engineering** | Can a technical reader trust the design? | Open the code and the sources |

The reviewers may open the link alone, without anyone explaining it, so the headline of each step must tell the story by itself.

**The same squares travel** from the hundred of the opening to the tool, and from the tool to the story of the client.

## The shapes

Each failure has its own shape. It is the same in the opening, in the buttons and in the panels.

| Shape | Meaning |
|---|---|
| Hollow square | Missing |
| Diamond | Does not match the source |
| Half square | Changed |
| Small dot | Gone |

In the opening, the number of squares must come from the numbers of the source. A test checks it. The first three must be recent, so that nobody thinks that the problem is already solved. The last one looks back ten years, because pages disappear little by little.

## The story, in two acts

1. **Without the guard**, three scenes. The information arrives, something goes wrong, and **nothing looks wrong**. Do not hint at the problem on the client's screen. That is the point. The third scene shows the damage.
2. **"Turn the guard on"** is for the person to press. The same reading goes on: the guard compares, recovers or corrects, and reports. It says what it saw, and does not guess why.
3. **The end** puts the two results side by side.

In "Does it match the source?", the numbers of the date travel from the source to the screen. When the day and the month are swapped, their paths cross. Then the wrong contracts leave the others and come together, because the pattern is what the team needs.

## The way through PIOS

The drawing of the tool has six parts and the same eight squares in each one. A solid circle means that Codara has published that part, a hollow one that we suppose it. The gate is the only dark part, because it is what we add.

In the story, a thin line with four stops says where each step happens. A closed gate cuts the line, and an open one lets it pass. The word next to it always says which one it is.

## Light and dark have a meaning

- **Light** surfaces are what a client can see.
- **Dark** surfaces are inside Codara: the report, the team, the drill, and the note that explains how each step works.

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
- Technical note: 16 px on a dark teal card, to the right of the headline. It ends with the engineering concept, the script that does the step and a link to each one. It keeps the same height in every step, so that the buttons do not move. On a phone it goes after the panel.
- "This really happened": a soft orange block with larger text, so that nobody skips it.
- Text: 400, 17 px. Nothing smaller than 14 px.

## Movement

- A saved text travels from the original to PIOS in the same way, behind the guard.
- **Nothing plays by itself.** Everything moves only when a person presses something. A test checks that there is no timer.
- When the article changes, the old date is crossed out on the original and the new one lands next to it. The client's copy stays calm.
- When the day and the month are swapped, both numbers stay orange until the guard corrects them. The orange is for the person who watches, so the panel also says "The client gets no warning."
- A square leaves its place in the list, passes the reader and the guard, and lands in PIOS. About 1.5 seconds, with a short delay between squares.
- The count goes up as squares land. It never jumps ahead of them.
- Stop or restart cleanly if someone presses quickly.
- A text that changes rises into its place, the title first. A text that stays the same does not move, so the eye goes to what is new.
- **One part of the page fades into the next.** The old one leaves first, so that two texts are never on top of each other. The line of the menu slides to the open part.
- A link to another section glides there in 1.4 seconds, slow at the start and at the end. It stops if the reader moves the page.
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
