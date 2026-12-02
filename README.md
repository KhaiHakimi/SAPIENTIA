# Sapientia

**A workload-aware coordination app for Malaysian schools, with a gamified student home.**

Sapientia is an independent portfolio project. It is at an early stage: a full project plan, three working front-end prototypes and an empty application skeleton. It does not have a back end yet, and it should not be used with real school or student data.

> All data in this repository is fictional. Sapientia is not affiliated with, or endorsed by, the Ministry of Education Malaysia (KPM), DELIMa or any school.

---

## Contents

- [The problem](#the-problem)
- [The idea: held delivery](#the-idea-held-delivery)
- [What is in this repository today](#what-is-in-this-repository-today)
- [The student dashboard prototype](#the-student-dashboard-prototype)
- [Planned features](#planned-features)
- [Design principles](#design-principles)
- [Technology](#technology)
- [Running it](#running-it)
- [Roadmap](#roadmap)
- [Data protection and legal notes](#data-protection-and-legal-notes)
- [Status and licence](#status-and-licence)

---

## The problem

Teachers in many schools receive administrative tasks through chat groups at any hour of the day or night. Deadlines are often set without looking at what else a teacher already has to do. Evidence of work done, relief cover and homework load across subjects are tracked by hand.

These are observations to be tested, not measured facts. Phase 0 of the plan is a round of interviews with teachers to confirm, revise or reject each problem before any heavy coding starts.

## The idea: held delivery

The defining feature is **held delivery**. A task created outside working hours is held and only reaches its assignees on the next working morning. For example, a task created at 10pm on a Friday stays invisible until 7:30am on Monday.

- The sender sees plain-language confirmation, for example "Akan dihantar: Isnin, 7:30 pagi".
- An urgent override exists, but it needs a written reason, is logged and is counted in reports.
- Working days follow each school's own calendar and weekend setting, including schools whose weekend is Friday and Saturday.
- The time logic is treated as the product itself, so it is written as pure functions with an injected clock and tested case by case.

## What is in this repository today

| Part | What it is | State |
|---|---|---|
| `Sapientia_Project_Plan.md` | The master plan: phases, sprints, go/no-go gates, risks, security and testing approach | Written |
| `prototypes/login` | Sign-in screen prototype (Bahasa Melayu and English) | Static HTML, no real authentication |
| `prototypes/landing` | Landing page prototype with several design directions | Static HTML |
| `prototypes/student-dashboard` | Gamified student home (see below) | Static HTML, data kept in the browser only |
| `sapientia/` | The web app (Next.js, PostgreSQL) | Staff accounts, tasks, held delivery, notifications, timetable, deadline check, extension requests, the workload view, relief suggestions, lesson records, the private hours log, the monthly report, the material bank, pupil and guardian accounts, homework, two-step sign-in, and the Phase 6 AI and MCP features (all off by default) are built and tested with fictional data. See `sapientia/README.md` |
| `docs/` | OWASP review; stories and threat models for Phases 2, 3, 4 and 6, and the Phase 5 threat model | Written |

Nothing is deployed: the app runs locally against a Docker database. Pupil accounts (Phase 4, Sprint 11) and homework (Sprint 12) are real but hold fictional data only. The student board shows the class's real homework and timetable. XP, coins, fight records, shop purchases and the pahlawan are kept on the server; the streak, relics and subject mastery are still sample data.

## The student dashboard prototype

A single HTML file that shows what the student side could feel like. It is built as a pixel-art dungeon game, but the underlying content is ordinary school work.

**School life**
- **Quest map:** each homework task is a "room". The pupil can tick it as their own checklist; the XP and coins are paid once the teacher records the hand-in.
- **Level and streak:** XP raises the student's level; a streak counts consecutive days of work.
- **Today's timetable and a weekly timetable**, including a marker when a relief teacher covers a lesson.
- **Torch streak:** at the top of the page. Five torches for the school week light up as the student finishes at least one quest each day, with a running count of days in a row. Reminders are sent in the afternoon only.
- **Relics:** milestone badges that unlock as the student progresses.
- **Subject mastery** bars and a **class party** progress bar.
- **Weekly guardian:** a boss whose health falls as the week's quests are finished.

**Monster Lair (quiz battles)**
- The quiz is organised by **subject, chapter and level**. Each subject has chapters, and every chapter has four levels, each guarded by its own monster: Orang Bunian (Easy), Naga Laut (Medium), Harimau Jin (Hard) and Hantu Lelaki (Very Hard). Within a chapter, a level opens once the one before it is beaten. The student fights as a pahlawan; the pictures are in `prototypes/student-dashboard/art/`.
- Each monster speaks as a villain: a taunt as it enters, a jeer when the student answers wrongly, a cry when it is hit, last words as it falls, and a gloat (ending with "go and study") if the pahlawan falls.
- The questions are a Year 4 sample (two chapters per subject, three questions per level). The chapter titles have not been checked against the syllabus and no teacher has reviewed the questions.
- The battle screen is laid out like a classic handheld RPG: the monster at the top right, the student's pahlawan at the bottom left, name and HP plates, typed text and an answer menu.
- A right answer damages the monster. A wrong answer damages the pahlawan, and that question comes back until it is answered correctly.
- If the pahlawan's health runs out, the student retries with the questions and answers in a **new order**. After a fight with wrong answers, the screen names the chapter to revise.
- The characters are animated frame by frame from a sprite atlas (`art/sheet-*.png`): idle, attack, hit and die frames for the pendekar and each monster (the keris swing, the naga's water strike, the harimau's leap, the hantu's sword wave). On top of the frames: the attacker lunges across the arena, a hit flashes the figure white, the orang bunian's blow shakes the arena, and the pendekar hops when a monster falls. With reduced motion the figures hold still frames and the movement is switched off. The lair, icons and the Pahlawan Saya preview use the larger still pictures.
- Keyboard play works (keys 1 to 4 and the arrow keys), and animations switch off for people who ask for reduced motion.

**Personalisation**
- **My Warrior (Pahlawan Saya):** give the pahlawan a name and choose two outfit colours: one for the baju, trousers and tengkolok, one for the sampin (black, red, blue, white, green or purple). The colour shows in every battle frame, the menu icon and the preview; the swatches are the item pictures from the Malay warrior sheet (`art/outfit/`).
- **Profile photo:** upload a picture, which is cropped, shrunk and stored in the browser only (pictures of pupils are not uploaded).
- **Shop:** coins buy cosmetic skins, card frames and avatars. Items are cosmetic only and never affect marks. Skins are Stone Keep, Royal Hall, Forest Ruins, Ember Forge and Sakura Garden, each with its own pixel-art background.
- **Languages and themes:** Bahasa Melayu and English, light and dark.

The 12 sample quiz questions are placeholders and have not been reviewed against the school syllabus.

## Planned features

The plan splits the work into phases. Each phase is useful on its own, and the minimum viable product is the end of Phase 1.

| Phase | Theme | Main features |
|---|---|---|
| 0 | Validation | Teacher interviews, ranked problem list, user stories, paper sketches |
| 1 | Foundation and tasks (MVP) | Accounts, roles and invitations; task board and comments; audit log; held delivery with a holiday calendar; push and email notifications; installable web app; Bahasa Melayu and English |
| 2 | Capacity | Weekly timetable; feasibility check for deadlines (warns, never blocks); one-tap extension requests; workload view; relief teacher suggestions |
| 3 | Evidence | One-tap lesson records; monthly principal report (PDF and Excel); school-level wellbeing indicators; a private hours log only its owner can read; shared material bank |
| 4 | Students and guardians | Student timetable and homework; cross-subject homework load warning; guardian read-only view; institution accounts |
| 5 | Bullying reporting | Child-friendly reporting, a trusted-teacher choice, time-based escalation, append-only records. Gated on a legal review |
| 6 | AI and open standards | Turning an instruction into a task (a person always confirms), duplicate detection, a weekly digest, a read-only MCP server |

## Design principles

- **No monitoring of teachers.** There is no "last online", no time-in-app and no location tracking. Teachers see everything recorded about themselves.
- **Warn, never block.** Capacity checks inform people and leave the decision with them.
- **Data minimisation.** For students: name, class and a school-issued number only. No identity card number, address or health data.
- **Deny by default.** Every service checks the user's role and their relationship to the record. Unauthorised access returns "not found".
- **School isolation.** Every query is scoped to a school; refusal tests prove one school cannot read another.
- **Plain language.** The game theme appears in headings and friendly messages. Labels, buttons and error messages stay in plain Bahasa Melayu or English.
- **Calm where it matters.** Teacher, administrator and guardian screens, and the whole bullying module, stay neutral and quiet.

## Technology

**Prototypes:** plain HTML, CSS and JavaScript (no build step). Pixel art is drawn from letter grids as SVG. All text uses the VT323 pixel font from Google Fonts, chosen because its digits and letters (5 and S, 0 and 8) are easy to tell apart.

**Web app in `sapientia/`** (decisions D1 to D4 in the plan): Next.js 16 with TypeScript, PostgreSQL 16, pg-boss for scheduled jobs, Zod for validation, Luxon for time zones, Vitest and Playwright for tests. Sign-in uses Argon2id password hashing, HttpOnly cookies and rate limiting.

## Running it

**Prototypes.** Open any of these files in a modern browser:

- `prototypes/login/index.html`
- `prototypes/landing/index.html`
- `prototypes/student-dashboard/index.html`

An internet connection is needed for the Google Fonts file. The prototype's progress (photo, pahlawan name and outfit colours, shop purchases and battle records) is saved in the browser's local storage, so clearing site data resets it. The Next.js app keeps all of it except the photo on the server.

**Web app.** It needs Node 26 and Docker Desktop; the steps (database, migrations, seed, worker) are in `sapientia/README.md`.

## Roadmap

Sprints are two weeks, worked part-time. These dates are estimates and are re-estimated after each sprint.

| Sprints | Dates | Phase |
|---|---|---|
| S0 | 19 October to 30 October 2026 | 0 Validation |
| S1 to S5 | 2 November 2026 to 8 January 2027 | 1 Foundation and tasks (MVP) |
| S6 to S8 | 11 January to 19 February 2027 | 2 Capacity |
| S9 to S10 | 22 February to 19 March 2027 | 3 Evidence |
| S11 to S14 | 22 March to 14 May 2027 | 4 Students and guardians |
| S15 to S17 | 17 May to 25 June 2027 | 5 Bullying reporting (after legal review) |
| S18 onwards | from 28 June 2027 | 6 AI and open standards |

Each phase ends with a go/no-go gate. The next phase does not start until the gate passes. The one exception: Phase 6 was built early (November 2026) while Phase 5 waits for its legal review, because Phase 6 touches no pupil or bullying data.

## Data protection and legal notes

- Everything here uses fictional names and data. Do not add real school, teacher or student information to this repository, its screenshots or its demos.
- Phases 4 and 5 involve children's data and sensitive reports. They must not be built for real use before a written legal review of the workflow, parental consent arrangements and Personal Data Protection Act obligations.
- A real deployment would also need the relevant approvals from the Ministry and the school.
- Nothing in this repository is legal advice.
- The login prototype shows example wording about data protection and encryption. It is placeholder text for the design and is not a statement of compliance.

## Status and licence

Early stage. Phase 1 (the MVP) is built except for hosting and the demo video, Phase 2 (capacity) is built and its gate (G4) passed, and Phase 3 (evidence) is built and its gate (G5) passed. Phase 4 (students and guardians) is built with fictional data only; the legal review it asked for is still outstanding, so Phase 5 has not started (its threat model is written). Phase 6 (AI drafts, duplicate warnings, the weekly digest and a read-only MCP server) is built, with every AI feature off by default. Nothing is deployed and all data is fictional.

Licence: to be decided. Until a licence file is added, all rights are reserved by the author.

Author: KHAIRUL HAKIMI BIN MA'AMOR
