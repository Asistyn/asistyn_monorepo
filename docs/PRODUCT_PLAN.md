# Product plan

Updated 30 December 2026. **Vansh has approved the plan, the design and the order of work. Bhadresh has reviewed it. Building starts after he approves the folder structure and the code is pushed.**

This is the full build. If another document or chat disagrees, this plan wins.

| Document | What it holds |
|---|---|
| `PRODUCT_PLAN.md` | What we build, how it behaves and what we decided |
| `TEAMS_AND_SKILLS.md` | Every industry team, agent, skill and connection |
| `ARCHITECTURE.md` | How it is built |
| `BUILD_TASKS.md` | Phases, tasks and the prompts to use |
| `DESIGN.md` | Exact rules for every screen |
| [UI and UX plan](https://claude.ai/artifact/Gw28coE1AScgVZwSnYk4aw) | Menu, journeys, every screen with pictures, and the look. **It follows the design Vansh approved on 29 December** |

## What we are building

An AI team for any US business. The owner answers an interview, the app sets up the right agents, and they do the daily work inside the tools the business already uses. Later, people talk to that team through a wristband.

**Why:** win paying customers, including large companies, and raise a US pre-seed.

**It has failed if** agents invent facts, features only look finished, private data leaks, or approving the work becomes a job of its own.

## The four parts

| Part | What it is |
|---|---|
| **Web app** | The full product. Must also work in a phone browser |
| **Phone app** | iPhone and Android, with every feature the web app has |
| **Wristband** | Button, microphone, vibration, small light and fitness sensors |
| **Admin panel** | For our own team only, on the web |

A desktop app is not planned. The web app can be installed from the browser. We build one only if agents must work with files on a customer's computer.

## How a customer uses it

1. **Enter a website,** or describe the business by typing or voice.
2. **Check the summary** and correct it.
3. **Short interview.** The AI learns how the business gets work, does it and gets paid.
4. **Meet the team.** An org chart shows each suggested agent and the reason for it, with a small animation of how work is done and approved. The owner confirms once.
5. **Sign up** with email, Google or Apple to save the team. No private file is asked for before this.
6. **Start with 3 to 5 agents** and connect the first tools.
7. **Every day:** read Aria's brief, give her a goal, and approve what needs approval.

Repeating the interview shows suggested changes. It never deletes an agent or its settings by itself.

## Agents and trust

Aria is the Chief of Staff. She takes the owner's goals, shares out the work and reports back. In larger teams, a manager runs each department and checks its work before the owner sees it.

**Agents find work, not only wait for it.** Work starts when a person asks, at a set time, when another agent passes it on, or when something happens in the business. They still ask before anything leaves the app.

Every agent starts with approval and can earn trust for one routine task at a time.

| Level | What it can do |
|---|---|
| **Draft only** | Writes and suggests. Cannot ask to send anything |
| **Ask first** | Prepares an action and waits for a person. The normal level |
| **Trusted for one task** | Does one routine task alone, within limits, after good results. Only the owner can allow this, and can take it back at any time |

**Always needs a person:** payments, orders, refunds, deleting, prices, contracts, public posts about sensitive topics, hiring decisions, and legal, medical or tax work.

**"Never" rules win over everything.** No approval or trust level can override them.

**When an agent makes a mistake,** the owner can stop it, undo the action where possible, correct it and save the lesson. That task returns to Ask first.

## Features

Each customer sees only the departments their team needs. All of these are on web and phone. The names match the app's menu.

| Area | Features |
|---|---|
| **First day** | Business summary, interview, org chart, sign-up, first list |
| **Home** | Aria's morning and evening brief, waiting work, team activity, alerts, search |
| **Ask Aria** | Give a goal, see the plan and who does it, pause, get an update |
| **AI team** | Org chart, agent pages, chat, create and edit, skills, trust level, schedule, progress, stop button |
| **Approvals** | One list, edit, approve, ask for changes, reject, hand over, history, undo where possible |
| **Projects** | Goals, tasks, calendar, handover to a person, finished results, team chat |
| **Conversations** | Project, department and direct chats |
| **Departments** | One page each, holding the work below as tabs |
| **Files & knowledge** | Documents, business facts, corrections, sources |
| **Marketing** | Writing, images, video editor, media library, content calendar, posting, ads, search |
| **Sales and Customer Care** | Contacts, leads, messages, bookings, reviews, newsletters, consent |
| **Fundraising** | Donors, donations, grants, campaigns, partners, pitch deck, data room |
| **Operations** | Orders, stock, purchasing, production, shipping, quality, maintenance |
| **Finance** | Quotes, invoices, bills, expenses, profit, contracts |
| **People** | Shifts, hiring, training |
| **Reports** | Dashboards, weekly report, goals, compare locations |
| **Voice** | Voice notes, live talk, phone receptionist, call history |
| **Personal side** | Personal agents, fitness, private data |
| **Settings** | Approval rules, connections to business tools and social accounts, own AI keys, users and roles, clients and sites, plan and credits, security, export and delete, password reset, company sign-in |

**Admin panel:** customers and plans, AI cost, failed jobs, support requests, skill releases, requests for new industries, and turning a feature off. Our staff cannot open a customer's content without that customer's permission, and every visit is recorded.

### Images and video

Agents create real images, short videos and full YouTube videos. Long videos are built from many short clips, then joined with voice, music and captions in the video editor.

- The price is shown before each video. A failed one is not charged.
- A person approves before anything is posted.
- Real faces and voices need written consent. Realistic AI content is labelled.

### Voice

Voice is another way to reach the same agents, with the same permissions and limits.

- **Voice notes and live talk** in the web and phone apps.
- **Phone Receptionist:** answers incoming calls from facts the owner approved in advance, takes booking requests, and passes everything else to a person. It says it is an AI, and asks before recording where the law requires it.
- **No AI sales calls** until a US lawyer has checked the rules.

## Wristband and personal side

- **Press to talk.** It listens only while the button is pressed.
- People hear answers through **the earbuds they already own**, or the phone. The band has no speaker.
- Approvals happen in the phone app.
- Our own earbuds are a later option, only if customers need something normal earbuds cannot do.
- Order: phone app with existing earbuds, then the wristband. An Omi device may be used for a voice demo.

The phone and web apps have two dashboards: **Professional** and **Personal**. The personal side has personal agents and fitness records.

- **Personal data belongs to the person, not the company.** An employer can never see it. It is stored separately from the start.
- Fitness starts by connecting Apple Health, Google Health Connect and existing bands. Our own sensors come later.
- Fitness is a **paid add-on**. It tracks and coaches only. It never diagnoses.

## How customers pay

| What | How |
|---|---|
| **Everyday agent work** | Included in the monthly plan, up to a fair limit |
| **Images, videos and phone calls** | Monthly credits, with more to buy |
| **Their own AI account** | They pay us for the app and pay that AI company for usage. No credits used |
| **Fitness** | Paid add-on |
| **Private installation** | Enterprise price |

We support a tested list of AI companies, not every one. If a customer's key stops working, the agent pauses and tells them. It never switches to our AI without permission. Plan prices are not decided.

## Rules we do not break

1. One app for every industry. The nonprofit is the first customer, not the limit.
2. No fixed number of agents.
3. Every feature is built new. The earlier Replit app is a useful reference. Its code is not copied.
4. Each customer's data stays separate. Inside one business, clients, sites and departments can also be separated.
5. Private details are removed before anything goes to an AI, including from the interview, uploads and voice.
6. A feature counts as finished only when someone shows it working in the real app.
7. We never sell something marked Planned.

## Phases

Approved by Vansh on 29 December 2026. The 17 phases, from 0 to 16, and every task are in `BUILD_TASKS.md`.

- **5 January 2027 is the target for a first working demo,** with real AI and made-up data. It must show three jobs that work well: interview and team, newsletter, and approvals. Donors and the grant check are added only if they are finished. The date is at risk, because building has not started and the [first-day screens](https://claude.ai/artifact/FvKJKbeZDygPfZ5k1tWwq6) wait for Vansh's OK.
- **The first nonprofit was promised the nonprofit features in the earlier Replit app.** It is expected to start from the end of January, after phase 6.
- **Order of teams:** nonprofit; agency and solo person; manufacturer; restaurant and shop; spa, salon and hotel; clinic. Clinics wait for the health privacy agreements.
- **DrSexEd uses the app first,** before the independent nonprofit.
- We measure real speed in the first three days of building, then set the other dates.

## Decisions still open

| # | Question | Who |
|---|---|---|
| 1 | Is the folder structure approved, and is the protection before sign-up enough? | Bhadresh |
| 2 | Was the nonprofit told its data stays on its own server? If yes, hosting must change | Vansh |
| 3 | What must the nonprofit have on day one, and which donation tool does it use? | Vansh |
| 4 | Which UI library do we build with? It must match `DESIGN.md` exactly | Bhadresh |
| 5 | Which AI company first, and what is the testing limit? Suggested limit: $100. Compare a second after the demo | Bhadresh, Vansh |
| 6 | Who makes the final technical decision? Suggested: Bhadresh | Vansh |
| 7 | How many hours a week can each person really work? | Everyone |
| 8 | Plan prices. Also register the Asistyn domains and get the US trademark check | Vansh |
| 9 | Which vendors can make the wristband prototype, at what cost and by when? | Adnan |
| 10 | Which hosting: AWS with Cloudflare, or Oracle? | Bhadresh |
| 11 | What does each manager agent do, and what are its limits? | Chayan, Vansh |

## Who does what

| Person | Role |
|---|---|
| **Vansh** | Oversees the build, decides what we build and accepts finished work |
| **Bhadresh** | All development: engine, database, security, hosting and screens. Reviews Chayan's work first |
| **Chayan** | AI, skills and agents |
| **Adnan** | Operations, and the wristband prototype: finding and contacting vendors |

**Codex builds. Claude plans, writes the prompts and reviews every task.** Nothing is merged without passing tests, a Pass from Claude and Vansh's "merge".

## Decisions made

| Date | Decision |
|---|---|
| 23 Dec | US market, open to every industry and to solo people |
| 23 Dec | Outside AI models only at first. TypeScript, Next.js, NestJS, PostgreSQL, no Lucide icons. shadcn/ui was listed here, and is no longer a rule since 27 December |
| 23 Dec | Built under Motion 8 and JRSDI |
| 24 Dec | The Motion 8 website look is rejected for this app |
| 26 Dec | One app, built from scratch. The Replit app gets no new features |
| 26 Dec | Ready-made industry teams, and new agents made from tested skills |
| 27 Dec | Trust grows: agents can earn one routine task at a time |
| 27 Dec | Images and full videos are part of the product. Customers can connect their own AI accounts |
| 27 Dec | Wristband is our device. Existing earbuds are used for listening |
| 27 Dec | Separate professional and personal dashboards. Fitness is a paid add-on |
| 27 Dec | One phone app for iPhone and Android, with everything the web app has. No desktop app |
| 27 Dec | We need our own admin panel |
| 27 Dec | The product is called Asistyn. Logo and logo animations are final: `BRAND.md` |
| 29 Dec | The app's design is chosen: version 16, now called [Asistyn v1 design](https://claude.ai/artifact/8Mz88FRcXudHuB2Yd18mVs). Version 17 and all older looks are dropped |
| 29 Dec | Fonts with the feel of Claude: Source Serif 4 and Hanken Grotesk |
| 29 Dec | Agents have drawn avatars, never photos or real faces. Aria is the Chief of Staff |
| 29 Dec | Menu names are Approvals and AI team |
| 29 Dec | The first day shows the team as an animated org chart, and sign-up comes after it |
| 29 Dec | Codex builds and Claude reviews, the way PEO Marketplace was planned |
| 29 Dec | One private repository, managed with Nx, and built for large scale from the start |
| 29 Dec | Phases 0 to 16 are approved. Building starts after Bhadresh's review |
| 30 Dec | Bhadresh agreed to Nx, PostgreSQL, pg-boss, the scale test and the order of work. He owns all development, and Chayan owns AI |
| 30 Dec | The repository is `Asistyn/asistyn_monorepo` |
