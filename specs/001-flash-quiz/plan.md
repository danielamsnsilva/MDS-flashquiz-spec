# Implementation Plan: Flash Quiz

**Branch**: `claude/youthful-ptolemy-gw0s5u` | **Date**: 2026-12-11 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Flash Quiz is a single-page quiz: a start screen, at least 8 multiple-choice questions shown
one at a time with a 15-second countdown, a progress count, immediate correct/incorrect
feedback, and a score screen with Restart. It must look polished and work on phone, desktop
and keyboard.

The approach: a static site in `site/` with one `index.html`, one `styles.css`, one `app.js`
and `questions.json`. The UI is built with React 18.3.1, loaded from copies kept in
`site/vendor/` and used through `React.createElement`, with no JSX and no build step. One
reducer holds the quiz state and only accepts actions that are valid for the current screen.
The countdown is measured against a deadline so it stays accurate. Netlify serves `site/`
as-is. Details: [research.md](./research.md).

## Technical Context

**Language/Version**: HTML5, CSS3, JavaScript (ES2020, run directly by current evergreen
browsers; no transpiling)

**Primary Dependencies**: React 18.3.1 and ReactDOM 18.3.1, UMD production builds, kept in
the repository under `site/vendor/` (see research R1). No other dependencies.

**Storage**: `site/questions.json` (read-only question data, fetched at start-up). Quiz
progress is kept in memory only; nothing is saved between visits.

**Testing**: manual verification of every acceptance criterion following
[quickstart.md](./quickstart.md) (constitution Principle V). No automated test suite.

**Target Platform**: current Chrome, Firefox, Safari and Edge on desktop and mobile, served
as a static site by Netlify.

**Project Type**: static single-page web app (front end only, no backend).

**Performance Goals**: feedback within 0.5 s of an answer (SC-002); timeout registered between
15 and 16 s (SC-003); first screen usable within about 2 s on a typical mobile connection
(total page weight about 150 KB, mostly React).

**Constraints**: no build step, no JSX, no package manager files in the repository; usable
from 320 px wide; keyboard operable; WCAG 2.1 AA contrast; works with reduced motion.

**Scale/Scope**: 1 player per page, 8 questions in v1 (the format allows more), 6 screens,
about 4 source files.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Checked against constitution v3.0.0.

| Principle / Rule | Status | How the plan meets it |
|------------------|--------|-----------------------|
| **I. Static single-page app, no backend** | ✅ Pass | Only static files in `site/`; no server code, database or accounts. No storage between visits, so nothing to degrade. |
| **II. HTML/CSS/JS with React, no build step** | ✅ Pass | React/ReactDOM 18.3.1 pinned, kept in `site/vendor/`, loaded with `<script>` tags. Components use `React.createElement`; no JSX, TypeScript or Babel. Plain `styles.css`. No build step, no `package.json`. No other library. |
| II. Other third-party libraries need a recorded reason | ✅ Pass | None added. System fonts only. |
| **III. Question data in JSON** | ✅ Pass | All questions in `site/questions.json`; format documented in [contracts/questions.schema.json](./contracts/questions.schema.json); missing or invalid file shows an error screen. |
| **IV. Responsive and accessible** | ✅ Pass | Mobile-first single column from 320 px; real buttons; keyboard and number keys; managed focus; visible focus outline; live region; AA contrast; reduced motion (research R6/R7). |
| **V. Manual verification** | ✅ Pass | [quickstart.md](./quickstart.md) lists a manual check for every requirement and success criterion, including phone width, keyboard-only and contrast checks. |
| Tech constraints: Netlify, no build command | ✅ Pass | `netlify.toml` only sets `publish = "site"`; no build command. |
| Tech constraints: test via local server | ✅ Pass | Quickstart uses `python3 -m http.server`. |
| Workflow: small, descriptive commits | ✅ Pass | To be followed in `/speckit-implement`; tasks are sized for one commit each. |

**Result**: all gates pass before research. No violations, so Complexity Tracking is empty.

**Re-check after Phase 1 design**: ✅ still passing. The data model, contracts and quickstart
add no dependencies, no build step and no server. The one new file outside `site/`
(`netlify.toml`) is allowed by the constitution for settings.

## Project Structure

### Documentation (this feature)

```text
specs/001-flash-quiz/
├── plan.md                      # This file
├── research.md                  # Phase 0: decisions R1–R9
├── data-model.md                # Phase 1: question data + quiz state and transitions
├── quickstart.md                # Phase 1: run locally + manual validation V1–V10
├── contracts/
│   ├── questions.schema.json    # Format of site/questions.json
│   └── ui-contract.md           # Screens, keyboard, announcements
├── checklists/
│   └── requirements.md          # Spec quality checklist
└── tasks.md                     # Phase 2 output (/speckit-tasks - not created here)
```

### Source Code (repository root)

```text
netlify.toml                     # publish = "site", no build command

site/                            # Everything Netlify publishes
├── index.html                   # Page shell: meta viewport, styles, root element,
│                                #   live region, script tags (React, ReactDOM, app.js)
├── styles.css                   # All styling: custom properties, layout, states,
│                                #   focus, urgent countdown, reduced motion
├── app.js                       # The React app: data loading + validation, reducer,
│                                #   countdown hook, components (App, StartScreen,
│                                #   QuestionScreen, Countdown, ResultsScreen, ErrorScreen)
├── questions.json               # 8 general-knowledge questions
└── vendor/
    ├── react.production.min.js      # React 18.3.1 (UMD)
    └── react-dom.production.min.js  # ReactDOM 18.3.1 (UMD)
```

**Structure Decision**: a single static site in `site/`, matching the request for one
`index.html` with separate CSS and JS files and a `questions.json`. Keeping the app in its own
folder lets Netlify publish only the app and not the Spec Kit files at the repository root.
There is no `src/` or `tests/` folder, because nothing is compiled and testing is manual.
If `app.js` grows past roughly 400 lines it may be split into a few plain scripts loaded in
order, still without modules or a build step.

## Complexity Tracking

No constitution violations; nothing to justify.
