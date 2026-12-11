---

description: "Task list for Flash Quiz implementation"
---

# Tasks: Flash Quiz

**Input**: Design documents from `/specs/001-flash-quiz/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: No automated tests were requested, and constitution Principle V makes manual checks
the quality gate. Each story therefore ends with **manual verification** tasks that follow
[quickstart.md](./quickstart.md). A story is done only when its verification task passes.

**Organization**: Tasks are grouped by user story so each story can be built and checked on
its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on unfinished tasks)
- **[Story]**: Which user story this task belongs to (US1–US4)
- Every task names the file it changes

## Path Conventions

- The app lives in `site/` (published by Netlify); `netlify.toml` is at the repository root
- No `src/`, `tests/`, `package.json` or build output (constitution Principle II)
- Components use `const h = React.createElement` (no JSX); see research R2

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the static site skeleton, React copies and question data.

- [X] T001 Create the `site/` and `site/vendor/` folders and a `netlify.toml` at the repository root containing only `[build]` with `publish = "site"` and no build command (research R8)
- [X] T002 [P] Add React 18.3.1 UMD production builds as `site/vendor/react.production.min.js` and `site/vendor/react-dom.production.min.js`, taken from the official npm packages (e.g. `npm pack react@18.3.1 react-dom@18.3.1` in a scratch folder, then copy `package/umd/*.production.min.js`); add no `package.json` or `node_modules` (research R1)
- [X] T003 [P] Write `site/questions.json` with a `title` of "Flash Quiz" and exactly 8 general-knowledge questions, satisfying `data-model.md` Quiz.title, Quiz.questions, Question.id, Question.question, Question.options and Question.answer, and [contracts/questions.schema.json](./contracts/questions.schema.json); mix 3- and 4-option questions so both cases are exercised
- [X] T004 [P] Create `site/index.html`: `lang="en"`, `meta charset` and `meta viewport`, `<title>Flash Quiz</title>`, link to `styles.css`, a `<main id="root">`, a visually hidden `<div id="announcer" aria-live="polite">`, a `<noscript>` message, then plain `<script defer>` tags in order: `vendor/react.production.min.js`, `vendor/react-dom.production.min.js`, `app.js`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Base styles, app skeleton, data loading/validation and the reducer that every story builds on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 [P] Write base styles in `site/styles.css`: CSS custom properties for the colour palette (chosen to meet WCAG 2.1 AA), spacing and type scale; system font stack; mobile-first centred card (full width with padding on phones, `max-width: 40rem` on desktop); base `button` style with at least 48 px height; strong `:focus-visible` outline; `.visually-hidden` utility; `@media (prefers-reduced-motion: reduce)` that disables transitions and animations (research R6/R7)
- [X] T006 Create the app skeleton in `site/app.js`: wrap in an IIFE with `'use strict'`; define `h = React.createElement`, `TIME_LIMIT_MS = 15000`, `MIN_QUESTIONS = 8`; add an `announce(message)` helper that writes to `#announcer` (clearing it first so repeats are read); mount `App` with `ReactDOM.createRoot(document.getElementById('root'))`
- [X] T007 Implement `validateQuiz(data)` in `site/app.js`, enforcing `data-model.md` Quiz.title, Quiz.questions (at least `MIN_QUESTIONS`), Question.id (non-empty and unique), Question.question, Question.options and Question.answer (must equal exactly one option); return `{ ok: true, quiz }` or `{ ok: false, message }` where the message names the first failing question by id (data-model "Validation behaviour")
- [X] T008 Implement the initial state and reducer in `site/app.js` holding `data-model.md` Attempt.phase, Attempt.quiz, Attempt.error, Attempt.index, Attempt.deadline and Attempt.results; handle `LOADED` (valid → `start`, invalid → `error`) and `LOAD_FAILED` (→ `error`); make the reducer return the state unchanged for any action not allowed in the current phase (data-model "State transitions")
- [X] T009 Implement the `App` component's loading in `site/app.js`: on mount `fetch('questions.json', { cache: 'no-cache' })`, parse JSON, run `validateQuiz`, dispatch `LOADED`/`LOAD_FAILED`; render the Loading screen and the `ErrorScreen` ("The quiz couldn't be loaded" heading plus the message, announced) per [contracts/ui-contract.md](./contracts/ui-contract.md)
- [X] T010 Manual check: serve `site/` with `python3 -m http.server 8000`; confirm the page loads with no console errors, and that broken JSON and a missing file each show the error screen (quickstart V4 step 4, first and last bullets)
  - Result (2026-12-11, Chromium via Playwright, local server): valid file loads with no console errors ✅; broken JSON → "The question file is not valid JSON." ✅; missing file → "Could not load the questions (HTTP 404)." ✅; both announced via the live region ✅

**Checkpoint**: Data loads and validates; errors are shown clearly. User story work can begin.

---

## Phase 3: User Story 1 - Play through the quiz and see my score (Priority: P1) 🎯 MVP

**Goal**: Start screen → one question at a time with progress → immediate feedback → Next → score screen.

**Independent Test**: Start the quiz, answer every question (some right, some wrong) and confirm feedback, progress and the final score are correct (quickstart V1).

### Implementation for User Story 1

- [X] T011 [US1] Add `START`, `ANSWER(option)` and `NEXT` to the reducer in `site/app.js`: `START` (only in `start`) sets `data-model.md` Attempt.index to 0 and Attempt.results to `[]`, → `question`; `ANSWER` (only in `question`) appends a Result with `data-model.md` Result.questionId, Result.chosen and Result.correct, → `feedback`; `NEXT` (only in `feedback`) advances Attempt.index or, after the last question, → `results` (FR-007, FR-009, FR-012)
- [X] T012 [US1] Implement `StartScreen` in `site/app.js`: heading with `data-model.md` Quiz.title, the line "N questions · 15 seconds each" (N from `data-model.md` Quiz.questions), and a **Start** button that receives focus on mount and dispatches `START` (FR-001)
- [X] T013 [US1] Implement `QuestionScreen` in `site/app.js` for the `question` phase: progress text "Question i/N" plus a matching progress bar (from `data-model.md` Attempt.index and Quiz.questions), the question text as a heading with `tabindex="-1"` that receives focus whenever a new question appears, and `data-model.md` Question.options rendered in order as a list of `<button>`s prefixed 1–4 that dispatch `ANSWER` (FR-002, FR-003, FR-004)
- [X] T014 [US1] Add the feedback state to `QuestionScreen` in `site/app.js` (`feedback` phase): disable all option buttons; mark the chosen option correct (✓) or incorrect (✗) and highlight the correct option with ✓; show "✓ Correct!" or "✗ Incorrect. The answer is X." and `announce` it; show a **Next** button (labelled **See results** on the last question) that receives focus and dispatches `NEXT` (FR-007, FR-008, FR-009)
- [X] T015 [US1] Implement `ResultsScreen` in `site/app.js`: "Your score" heading that receives focus, "X / N correct" where X counts `data-model.md` Attempt.results with Result.correct true, a score-band line (7–8 "Great job!", 4–6 "Nice work!", 0–3 "Keep practising!", scaled by N), and `announce("You scored X out of N.")` (FR-010)
- [X] T016 [P] [US1] Style the start, question, options, feedback and results screens in `site/styles.css`: progress text and bar, numbered option buttons, correct/incorrect/disabled states using colour plus icon (AA contrast in every state), feedback message, Next button, score display, consistent look across screens (FR-008, FR-020)
- [X] T017 [US1] Manual verification: run quickstart V1 and V4 step 1 (rapid repeated clicks) in a desktop browser; record pass/fail for each step here
  - Result (2026-12-11, Chromium 1280×800 via Playwright): V1.1 start screen shows title + "8 questions · 15 seconds each", Start focused ✅; V1.2 "Question 1/8", 3–4 numbered options, heading focused on every question ✅; V1.3 correct → "✓ Correct!", option marked ✓, all options disabled, Next focused, announced ✅; V1.4 wrong → "✗ Incorrect. The answer is …", chosen marked ✗, correct marked ✓, announced ✅; V1.5 progress advances 1→8, last button reads "See results" ✅; V1.6 "4 / 8 correct" matches the 4 correct answers, heading focused, "You scored 4 out of 8." announced ✅; V4.1 a second click on another option after answering is ignored (score unchanged) ✅; no console errors ✅

**Checkpoint**: User Story 1 is a complete, playable quiz (without countdown or restart) — the MVP.

---

## Phase 4: User Story 2 - Answer against a 15-second countdown (Priority: P2)

**Goal**: Each question has a visible 15-second countdown; running out counts as wrong.

**Independent Test**: Leave a question unanswered and confirm "Time's up" appears between 15 and 16 seconds, the answer is revealed, and the question scores as wrong (quickstart V2).

### Implementation for User Story 2

- [X] T018 [US2] Extend the reducer in `site/app.js`: set `data-model.md` Attempt.deadline to `Date.now() + TIME_LIMIT_MS` whenever a question is entered (`START` and `NEXT` to a further question) and set it to `null` on leaving `question`; add `TIMEOUT` (only in `question`) that appends a Result with Result.chosen `null` and Result.correct `false`, → `feedback` (FR-005, FR-006, FR-012)
- [X] T019 [US2] Implement a `useCountdown(deadline, active, onTimeout)` hook in `site/app.js`: a 250 ms `setInterval` computes remaining ms from the deadline (never from tick counts), calls `onTimeout` once at 0, re-checks on `visibilitychange`, and clears its interval and listener on cleanup (research R4)
- [X] T020 [US2] Implement a `Countdown` component in `site/app.js` used by `QuestionScreen`: `role="timer"` and no live announcement, whole seconds left rounded up ("12s"), a bar sized to the remaining fraction, an `urgent` class at 5 s or less, and a frozen value during feedback (0s after a timeout) (FR-005, ui-contract Question/Feedback)
- [X] T021 [US2] Add the timeout variant of feedback to `QuestionScreen` in `site/app.js`: "⏱ Time's up! The answer is X." announced, correct option highlighted, all options disabled, **Next** focused (FR-006, FR-008)
- [X] T022 [P] [US2] Style the countdown in `site/styles.css`: number and bar, smooth bar shrink (no transition under reduced motion), urgent style for the last 5 seconds that keeps AA contrast and is not colour-only (e.g. bolder text or an icon)
- [X] T023 [US2] Manual verification: run quickstart V2 (with a stopwatch) and V4 step 2 (answer at 0); record pass/fail for each step here
  - Result (2026-12-11, Chromium via Playwright, real time): V2.1 starts at 15s and counts 15→14→13→12 once per second, `role="timer"` ✅; V2.2 not urgent at 6s, urgent style at 5s ✅; V2.3 "⏱ Time's up! The answer is Mars." at 15.39 s (inside 15–16 s), countdown shows 0s, correct option highlighted, options disabled, announced, Next focused ✅; V2.4 next question restarts at 15s; final score 5/8 counted all three timeouts as wrong ✅; V2.5 answering at 13s freezes the countdown at 13s ✅; V2.6 after 20 s on another tab the question shows "Time's up" ✅, but the headless browser kept the original tab "visible", so real background-tab slowdown was **not** exercised; re-check in a real browser (left for the owner's manual pass); V4.2 click at 14.99 s: only one result recorded (the timeout won), never two ✅; no console errors ✅
  - Fix during verification: question headings (focused by script) no longer show the orange focus box to mouse users; countdown icon moved next to the number

**Checkpoint**: User Stories 1 and 2 work together; timeouts are scored correctly.

---

## Phase 5: User Story 3 - Restart the quiz (Priority: P3)

**Goal**: Restart from the score screen begins a fresh attempt at question 1.

**Independent Test**: Finish a quiz, press Restart, and confirm question 1/N with a full countdown and a score that counts only the new attempt (quickstart V3).

### Implementation for User Story 3

- [X] T024 [US3] Add `RESTART` to the reducer in `site/app.js` (only in `results`): reset `data-model.md` Attempt.index to 0 and Attempt.results to `[]`, set a new Attempt.deadline, → `question`, skipping the start screen (FR-011)
- [X] T025 [US3] Add a **Restart** button to `ResultsScreen` in `site/app.js` that dispatches `RESTART`, with no page reload; confirm focus then lands on the question 1 heading (ui-contract Results)
- [X] T026 [US3] Manual verification: run quickstart V3; record pass/fail here
  - Result (2026-12-11, Chromium via Playwright): attempt 1 scored "2 / 8 correct" ✅; V3.1 Restart → "Question 1/8", 15s, question heading focused, no page reload ✅; V3.2 attempt 2 scored "7 / 8 correct", counting only the new answers ✅; no console errors ✅

**Checkpoint**: All gameplay stories (US1–US3) work.

---

## Phase 6: User Story 4 - Comfortable on phone, desktop and keyboard (Priority: P4)

**Goal**: Polished, responsive and fully keyboard-operable on every screen.

**Independent Test**: Play a full quiz at 320 px with touch, then on desktop with only the keyboard (quickstart V5, V6, V7).

### Implementation for User Story 4

- [X] T027 [US4] Add number-key shortcuts in `site/app.js`: a `keydown` listener active only in the `question` phase that maps keys 1–4 to the matching option (ignored if that option does not exist, and ignored when a modifier key is held) (FR-013)
- [X] T028 [P] [US4] Complete the responsive layout in `site/styles.css`: no horizontal scroll at 320, 375, 768 and 1440 px; long question and option text wraps (`overflow-wrap: anywhere`); comfortable layout in short landscape viewports; desktop card centred (FR-016, spec edge cases)
- [X] T029 [P] [US4] Visual polish in `site/styles.css`: refine palette, typography, spacing, shadows and hover/active states for an attractive, consistent look on all screens; keep every colour pair at WCAG 2.1 AA (FR-015, FR-020)
- [X] T030 [US4] Manual verification: run quickstart V4 steps 3 and 5, V5, V6 and V7 (contrast tool, screen reader if available, reduced motion); record pass/fail here and fix any failures in the relevant task's file
  - Result (2026-12-11, Chromium via Playwright): V5 no horizontal scroll on start/question/feedback/results at 320×640, 375×667, 768×1024 and 1440×900 ✅; options 60 px tall ✅; card 640 px wide and centred on desktop ✅; V4.5 very long question/option text wraps at 320 px with no overflow ✅; V4.3 rotating 375×667 → 667×375 mid-question keeps "Question 2/8", the question and the time ✅; V6 keyboard-only full quiz: Start focused → Enter, Tab to options, Space and keys 1–4 answer, Shift+3 and an out-of-range key are ignored, a key after answering is ignored, Enter for Next, results heading focused, Tab → Restart, Enter restarts at 1/8 15s; scored 8/8 ✅; focus ring visible on every button ✅; V7 contrast: 49 text/background pairs across all states, minimum 5.3:1, no failures ✅; focus ring 15.99:1, option border 4.47:1, timer bars ≥ 5.1:1 against the track ✅; reduced motion: card/feedback animations, option transitions, bar transition and urgent pulse all off, countdown still shows the time ✅; feedback uses text + icon, not colour alone ✅
  - Fixes during verification: focus ring changed from amber (2.2:1 on white, failing AA for UI components) to dark indigo; progress and countdown kept side by side on narrow screens instead of wrapping
  - **Not checked here**: screen-reader output (no screen reader in this environment; the live-region text was checked instead) and a real phone; both left for the owner's manual pass

**Checkpoint**: The full spec is implemented.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Documentation, compliance re-check, deploy and final validation.

- [X] T031 [P] Update `README.md` with what Flash Quiz is, how to run it locally (static server from `site/`), how to edit `site/questions.json` (link to the schema), and how it deploys on Netlify
- [X] T032 Constitution compliance pass over `site/app.js`, `site/styles.css` and `site/index.html`: no JSX, no extra libraries, no `package.json`/build files in the repository, questions only in `site/questions.json`; remove leftover debug code; if `site/app.js` exceeds about 400 lines, consider splitting into ordered plain scripts (plan Structure Decision)
  - Result (2026-12-11): no `package.json`, `node_modules`, `.ts`, `.jsx` or `.scss` files ✅; no JSX, imports, Babel or debug code in `site/app.js` ✅; no external requests (the only URL is the SVG namespace inside the inline favicon) ✅; questions only in `site/questions.json` ✅. `site/app.js` is 513 lines (about 90 are comments/blank); kept as one file because splitting would add ordered globals across several scripts for no clear gain
- [X] T033 Manual verification: run quickstart V8 (edit a question in `site/questions.json`, reload, see the change); record here
  - Result (2026-12-11, Chromium via Playwright, on a copy of the site): Q2 read "What is the largest ocean on Earth?"; after editing only the JSON and reloading the same page it read "EDITED: Which ocean is the largest?" (no stale cached copy) ✅
- [X] T034 Deploy on Netlify using `netlify.toml` (needs the project owner's Netlify account) and run quickstart V9 on the live URL, including checking that `/specs/` is not reachable; record here
  - Result (2026-12-11, live at https://flashquiz-spec.netlify.app/, deployed by the owner; checked with Chromium via Playwright): `app.js`, `styles.css` and `questions.json` are byte-identical to the repository ✅; `/specs/…`, `/.specify/…`, `/netlify.toml` and `/README.md` all return 404, so only `site/` is published ✅; full quiz on iPhone 13 emulation and on 1440×900 desktop: score "6 / 8 correct" as expected, no horizontal scroll, Restart → 1/8 15s, no console errors ✅
  - Note: Netlify adds a comment, a `/.netlify/scripts/hud` script and a fixed "Powered by Netlify" badge to the served `index.html`. At 320×568 the badge covers the right half of the **Next** button on the feedback screen (at 375×667 and larger it covers nothing). This comes from the host, not the app; see T036
- [ ] T035 Run quickstart V10 (look-and-feel rating by 4 people on phone and desktop); record the ratings here
  - **Open — needs the owner**: requires 4 real reviewers
- [ ] T036 Final review: confirm every verification task above (T010, T017, T023, T026, T030, T033–T035) is recorded as passed; nothing is called done with an unchecked or failed criterion (constitution Principle V)
  - **Open issue (live site)**: the Netlify badge overlaps **Next** on 320×568 screens (see T034); remove the badge in Netlify or decide to accept it
  - **Open**: T035 is not done yet, and two checks still need a person: a real phone (V5) and a screen reader (V7); the background-tab case (V2.6) should also be re-checked in a real browser. Until then the feature is not called done.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: no dependencies; T002–T004 can run in parallel after T001
- **Foundational (Phase 2)**: depends on Setup; blocks all user stories
- **US1 (Phase 3)**: depends on Foundational
- **US2 (Phase 4)**: depends on US1 (it adds the countdown to `QuestionScreen` and the reducer)
- **US3 (Phase 5)**: depends on US1 (it extends `ResultsScreen`); does not need US2, but if US2 is done, `RESTART` also sets the deadline
- **US4 (Phase 6)**: depends on the screens from US1–US3 existing
- **Polish (Phase 7)**: depends on all stories; T034 needs the owner's Netlify access, T035 needs 4 reviewers

### User Story Dependencies

```text
Setup → Foundational → US1 (MVP) ─┬─→ US2 ─┐
                                  └─→ US3 ─┴─→ US4 → Polish
```

### Within Each User Story

- Reducer actions before the components that dispatch them
- `site/app.js` tasks run in order (same file); `site/styles.css` tasks marked [P] can run alongside them
- Manual verification last; the story is done only when it passes

### Parallel Opportunities

- Setup: T002, T003, T004 (different files)
- Foundational: T005 (`styles.css`) alongside T006–T009 (`app.js`)
- US1: T016 (`styles.css`) alongside T011–T015
- US2: T022 (`styles.css`) alongside T018–T021
- US2 and US3 can be done in either order after US1
- US4: T028 and T029 are both in `styles.css`, so run them one after the other, but both can run alongside T027
- Polish: T031 (`README.md`) alongside T032

---

## Parallel Example: User Story 1

```bash
# app.js work in order:
Task: "T011 Add START, ANSWER and NEXT to the reducer in site/app.js"
Task: "T012 Implement StartScreen in site/app.js"
# ...T013–T015

# At the same time, in another file:
Task: "T016 Style the start, question, options, feedback and results screens in site/styles.css"
```

## Parallel Example: Setup

```bash
Task: "T002 Add React 18.3.1 UMD builds to site/vendor/"
Task: "T003 Write site/questions.json with 8 questions"
Task: "T004 Create site/index.html"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup) and Phase 2 (Foundational)
2. Complete Phase 3 (US1)
3. **STOP and VALIDATE** with T017 (quickstart V1)
4. Optionally deploy the MVP to Netlify for an early look

### Incremental Delivery

1. Setup + Foundational → data loads and errors are handled
2. + US1 → playable quiz with feedback and score (MVP)
3. + US2 → 15-second countdown and timeouts
4. + US3 → Restart
5. + US4 → responsive polish, keyboard shortcuts, accessibility checks
6. Polish → README, compliance pass, deploy, final validation

---

## Notes

- Small, descriptive commits: one task, or a small group of related tasks, per commit
- Record manual verification results directly under the verification task (e.g. "V1.3 pass")
- A failed check is fixed before the task is ticked, never ticked as done
- Keep class names consistent with [contracts/ui-contract.md](./contracts/ui-contract.md) so `styles.css` and `app.js` tasks can proceed in parallel
