# Design rules

**Approved by Vansh on 29 December 2026.** The app follows the "Asistyn v1 design": version 16 of the prototype, with avatars instead of photos, new fonts and two renamed menu items. This file replaces every earlier design rule. The Motion 8 look and all other directions are dropped.

| Source | Use it for |
|---|---|
| This file | Exact rules for building |
| [Asistyn v1 design](https://claude.ai/artifact/8Mz88FRcXudHuB2Yd18mVs) | How each screen looks and moves |
| [Asistyn first day](https://claude.ai/artifact/FvKJKbeZDygPfZ5k1tWwq6) | First day, org chart and first Home, with every state. **Drawn, waiting for Vansh's OK** |
| [UI and UX plan](https://claude.ai/artifact/Gw28coE1AScgVZwSnYk4aw) | Every screen with pictures, journeys, roles and words |
| [Design system](https://claude.ai/artifact/5FM8rvB4eWJW2B8VknWD9T) | `tokens.css`, fonts, avatars and logo files |

The links open only for people Vansh shares them with. The same screens are also in two picture packs: "Asistyn v1 screens" and "Asistyn first day screens".

**If they disagree,** this file and the UI and UX plan win over the prototype. **Do not copy the prototype's code.** Its furniture shop, names and numbers are made up.

**The UI library is not decided.** shadcn/ui is not final, so do not treat it as a rule. Any library must be able to match the values below.

## Rules for every screen
1. Show what needs a person first.
2. One filled button per view, or per approval. Everything else is an outline or plain text. The New task button in the top bar is the one extra allowed.
3. **Orange** is for the person: approve, review, create, send in a team chat. **Dark green** is for Aria and the system: hand work to Aria, ask for changes, save settings. Never swap them. The prototype shows orange on Delegate in Ask Aria, on the last setup step and on Save changes in Settings. Build those in green.
4. An approval shows the real content, who receives it, when, and what it costs. The button names the action: "Approve & send".
5. "Why this?" opens the files and chats that were checked. Missing information is shown as missing.
6. Every agent has an avatar, a job title and an AI label. No photos and no human faces.
7. Pause is on every task and agent. One button stops the whole team.
8. When the app cannot do something, it says what, why, and what to do instead.
9. Demo lines, such as "Simulation only" and "Demo replies", never appear in the real app.

## Layout
| Part | Web, 1,024 px and wider | Phone and tablet |
|---|---|---|
| Side menu | 241 px, can be folded | Opens from More |
| Top bar | 65 px: where you are, Search, notifications, New | Logo, search, notifications, New |
| Bottom bar | None | 67 px: Home, Approvals, Aria, Projects, More |
| Right column on Home | 317 to 348 px | Under the main content |
| Chat column | 317 px, can go full screen | Its own page |
| Review panel | From the right, 560 px | Sheet from the bottom, 20 px top corners |

**Side menu, in order:** workspace switcher; Home, Ask Aria, Approvals (count), Projects, Conversations; *Company:* Departments, AI team, Files & knowledge; *Pinned* agents; Settings; the person's own menu.

Departments depend on the business. Their own work sits inside the department page as tabs, for example Donors and Grants under Fundraising. Do not add main menu items for them.

## Colours
| Use | Value |
|---|---|
| Text | #191B1A |
| Quiet text | #656864 |
| Page and cards | #FFFFFF |
| Side menu | #F8F9F7 |
| Soft areas | #F7F8F6 |
| Lines | #E6E7E4 |
| Input outlines | #858585 |
| Orange button | #D14600, white text |
| Green button | #203C34, white text |
| Success and progress | #006B5E |
| Selected menu item | #FFECDF, text #B63C00 |
| Counts | #FFE2CF, text #AD3900 |
| "Needs approval" text | #A83800 |
| Pale orange area | #FFF0E6, text #A83800 only |
| Focus ring | #4083C6, 3 px, 2 px away |

**Departments:** Marketing #80549E, Sales #3565B0, Operations #067566, Finance #976220, Customer Care #AD4863, People #546889. Next free colours: #5F6B1E, #1F6A85, #7A5647.

Input outlines are darker than in the prototype on purpose, for people with low vision. There is no approved dark mode.

## Type
Two fonts, both free under the SIL Open Font License:
- **Source Serif 4** for greetings, page titles and Aria's brief on Home.
- **Hanken Grotesk** for everything else.

They are close to the feel of Claude, which Vansh asked for. Do not use Anthropic's own fonts. They are not licensed to us.

| Text | Web | Phone |
|---|---|---|
| Greeting, Source Serif 4, 420, letter spacing -0.022em | 41 px | 26.5 px |
| Page title, Source Serif 4, 420, letter spacing -0.022em | 31 px | 25.6 px |
| Aria's brief on Home, Source Serif 4, 450 | 18.3 px | 18.3 px |
| Section title, Hanken Grotesk 650 | 19.6 px | 19.6 px |
| Panel title, Hanken Grotesk 650 | 21.6 px | 21.6 px |
| Body | 15.2 px | 15.2 px |
| Menu, 500 | 15 px | 15 px |
| Button, 600 | 13.7 to 14.8 px | 14.8 px |
| Small text, the smallest allowed | 13 px | 13 px |

## Shapes and movement
- Corners: buttons and menu items 8 px, inputs 9, cards 12, documents 13.
- Buttons: 36 to 39 px high on the web, 44 px on phones and at the bottom of every approval.
- Rows are separated by lines. Use a box only for something people open or approve.
- Shadows only on floating things: `0 20px 75px rgba(14,31,26,.1)`.
- Icons: Phosphor, only through `packages/ui/src/icons.ts`. No Lucide icons.
- The sunrise picture is on Home and the brief, never behind text.
- Panels slide and rows open. Nothing else moves by itself, except the brief wave while it plays. With reduced motion on, everything stays still.

## Status words
Always show the word. Never use colour alone.

| Word | Meaning |
|---|---|
| Assigned | In the queue |
| In progress | Working, or trying again |
| Needs approval | Ready, waiting for a person |
| Needs your answer | The agent has a question |
| Sending | Approved and being sent |
| Completed | Finished, with proof |
| Checking | May have been sent, no answer came back. Never resend blindly |
| Did not work | Failed, with the reason |
| Paused | Stopped by a person or a limit, with the reason |
| Closed | Rejected, cancelled or expired |

"For later" is a tab in Approvals, not a status.

## Not in the prototype, but required
| Piece | Rule |
|---|---|
| First day | Website, corrections, two questions, meet the team, **then** sign up, one list, Home. Drawn: see "First day" below |
| Org chart | Owner, leaders, managers, specialists. First day and top of AI team. Drawn: see "First day" below |
| Trust level | Draft only, Ask first, Trusted for one task. On the agent page and in Approval rules |
| "I can't do that" | What is not possible, why, what to do instead, and an offer to save the request |
| Manager check | "Made by, checked by, you decide" in the review panel |
| Four states | Loading, empty, error, no permission, on every page |
| Sample data | Nonprofit data, always labelled "Sample data" |

## First day
Follow the "Asistyn first day" drawing. Its button "All screens" lists every screen and state, and is not part of the app.

- **Facts:** each one shows the page it came from, or "You told me". A missing fact says "I couldn't find this" and can be added later.
- **Jobs:** people pick one or two. That gives a team of 2 to 5 agents on the first day.
- **Team size:** one person gets no managers, and Aria checks the work. From 2 people, each chosen job brings its manager.
- **Chart:** a solid box starts today. A dashed box joins when needed. Starting a specialist also starts its manager.
- **Animation:** it builds the chart from the top, then one real job from the person's own choices moves down and comes back. The person presses Approve to finish it. Pause and Skip are always there, and it can be played again.
- **Movement off:** no animation. The same steps show as numbers 1 to 5 on a still chart.
- **Phone:** the same chart runs from top to bottom, and follows the job as it moves.
- **Skipping the list:** only the agent that needs it waits, with "Needs your answer" on Home. A newsletter without a list can be approved but not sent.
- **Until manager agents exist** (task 5.8), the Reviewer takes the check step, and the managers are not shown.

## A screen is finished when
- It matches the design on web and phone.
- It has all four states and its final words.
- Every button works, or is not there.
- It works by keyboard, and text meets WCAG 2.1 AA contrast.
