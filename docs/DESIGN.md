# Design

How the page looks, and why. `design/reference.html` is an early sketch: if it says something else, this file wins.

## 1. The one idea

**One square is one real thing, and it is always the same square.** You see it in the source, you see it travel, and you see where it ends. When 51 squares do not arrive, nobody needs a chart to understand it.

Everything else stays quiet: a lot of white, a soft teal mist, large and light headlines and thin lines. The look follows Codara's public website, so that the demo feels at home next to PIOS.

## 2. The page

| Part | Question it answers | Main action |
|---|---|---|
| **1. Real cases** | Does this really happen? | Next, Back, or skip to the story |
| **2. The tool** | What does it do, and which program does the work? | Next |
| **3. The story** | Who is the client, and what happens to it, without the guard and with it? | Turn the guard on |
| **4. One week at Codara** | What does the team do with the reports, how do we know that a correction is ready, and who checks the guard? | Press the PIOS reader, then Next, and run the two drills |
| **5. Engineering** | What really runs, how would it fit in PIOS, what can it not catch, and how can it grow? | Next, and open the code and the raw answer of the server |

The reviewers may open the link alone, so the headline of each step must tell the story by itself.

- **Real cases:** the number of squares comes from the numbers of the source, and a test checks it.
- **The tool:** the way through PIOS has six parts. A solid circle means that Codara has published that part, and a hollow one that we suppose it. The gate is the only dark part, because it is what we add.
- **The client:** who it is, its goal and the task of PIOS. Its contracts are the squares that travel to the first scene, and each one opens its real title and official link. It does not reveal that something will fail.
- **The story, first act:** the information arrives, something goes wrong, and nothing looks wrong on the client's screen. Do not hint at the problem. That is the point.
- **The story, second act:** the person turns the guard on. It compares, recovers or corrects, and reports. The end puts the two results side by side, and the same button leads to the next question. After the last one, it leads to the week.
- **The line with four stops** says where each step happens. A closed gate cuts it, and an open one lets it pass.
- **One week at Codara:** the whole panel is dark, because it is inside Codara. A map stays at the top of every step: the gazette, the PIOS reader, each PIOS and the team. The reader is the square that a person presses to begin. Below it, the week stays on the left, and its hollow squares fill after each correction. While a correction is being tested, a border says "Inside Codara" and a dark test PIOS takes the place of the clients. The drill is the step after the solution. It tests only the reader, and the formats that failed this week have an outline. One line, always visible, says what is live, what is a copy and what is invented.
- **The step after that drill** tests the guard. The text begins with its purpose: the guard judges the correction, so it must be checked before anyone believes it. Four short reasons follow, without numbers because they are not steps. Then come the two buttons and the eight rehearsals.
- **Engineering:** four slides, with one subject in each: what really runs, how it would fit in PIOS, what the guard cannot catch and how it can grow. The last button starts the page again.

## 3. Shapes

| Shape | Meaning |
|---|---|
| Hollow square | Missing |
| Diamond | Does not match the source |
| Half square | Changed |
| Small dot | Gone |

Each failure has the same shape everywhere.

## 4. Colours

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

- **Light surfaces** are what a client can see. **Dark surfaces** are inside Codara: the report, the drill and the technical notes. Never use a dark one for something the client sees.
- **On deep teal**, use `#8FD8D0` for arrived or passed, `#FFB765` for missing or failed, `#FFFFFF` for recovered, and `#D0ADEE` only for repeated or changed.
- **Orange and bright teal are for shapes and borders, never for words.** Their contrast is too low for text.
- **Never rely on colour alone.** Every state also has a shape and a word.

## 5. Type

One family, **Inter**, served by the app.

| Text | Style |
|---|---|
| Headline | 450, 25 to 46 px, very tight spacing |
| Section title | 450, 28 to 38 px |
| Description below the headline | 450, 20 px, in ink |
| Technical note | 16 px on a dark card, with the concept, the code and a link to each one. The same height in every step, so that the buttons do not move |
| Text | 400, 17 px. Nothing smaller than 14 px |

## 6. Movement

Movement shows where something goes. It never decorates.

- **Nothing plays by itself.** The story moves only when a person presses something. A test checks that there is no timer.
- **A square travels** from the list, through the reader and the guard, to PIOS. The count goes up as squares land, and never before.
- **In the week**, squares travel over the map in turns: the reader asks, the gazette answers, and each PIOS receives. A line says what one square is. A state appears when its squares have landed. The questions repeat only while the gazette has not answered.
- **A wrong date** travels too. When the day and the month are swapped, their paths cross.
- **A new text** rises into its place, the title first. A text that stays the same does not move.
- **A new part** arrives after the old one has left, and the line of the menu slides to it.
- **A button that opens something important** has a moving outline: turn the guard on, the PIOS reader and the two drills. The one of a drill stays until someone runs it.
- **Quick presses** never break a movement. With "reduce motion" active, each final state appears at once.

## 7. Checks for every screen

- It works at 390 px and at 1360 px, without sideways scrolling.
- The headline and the start of the panel are visible together on a normal laptop.
- On a phone, the headline stays at the top and the buttons at the bottom.
- Everything works with the keyboard, the focus is visible, and screen readers hear each step.
- Text contrast is at least 4.5 to 1.
- Two versions of a text carry the words "Old" and "New".

## 8. Avoid

Cards inside cards, gradients other than the teal mist, decorative icons, labels in capitals, loading spinners, and Codara's logo or drawings. Every page must say that this is Sebastian's demo and not an official Codara page.
