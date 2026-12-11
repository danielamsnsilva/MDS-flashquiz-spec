# Research: Flash Quiz

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-11

Each decision below resolves an open point from the plan's Technical Context. All choices are
checked against the constitution (v3.0.0), especially Principle II (HTML/CSS/JS with React,
no build step).

## R1. Which React version, and how is it loaded without a build step?

- **Decision**: React and ReactDOM **18.3.1**, using their UMD production builds
  (`umd/react.production.min.js`, `umd/react-dom.production.min.js`). Copies are kept in the
  repository under `site/vendor/` and loaded with plain `<script>` tags before `app.js`.
- **Rationale**: React 19 no longer ships UMD builds (checked: the `react@19.0.0` package has
  no `umd/` folder; `react@18.3.1` does). UMD files create the `React` and `ReactDOM` globals
  that a plain script can use directly, with no bundler or import maps. Keeping a copy in the
  repository (the constitution's preferred option) means the site does not depend on a CDN
  being up, and the version cannot drift.
- **How the copies are obtained**: once, at implementation time, from the official npm
  packages (for example `npm pack react@18.3.1 react-dom@18.3.1` and extracting the two
  files). No `package.json` or `node_modules` is added to the repository.
- **Alternatives considered**:
  - *React 19 via an ES module CDN (for example esm.sh)*: the CDN rewrites packages on its
    servers, which is effectively someone else's build step, and the site would break if the
    CDN is down. Rejected.
  - *Pinned CDN `<script>` links to unpkg/jsDelivr*: allowed by the constitution, but adds an
    external dependency at runtime. Kept as a fallback only.

## R2. How are components written without JSX?

- **Decision**: plain JavaScript using `const h = React.createElement;`, for example
  `h('button', { className: 'option', onClick }, label)`.
- **Rationale**: the constitution forbids JSX and in-browser compilers. `createElement` is
  React's public API and needs nothing extra. The app is small (about 6 components), so the
  syntax cost is low.
- **Alternatives considered**: `htm` (tagged-template JSX alternative): a third-party library
  that would need a recorded reason; not needed at this size. Babel standalone: forbidden.

## R3. How is quiz state managed?

- **Decision**: a single `useReducer` in the top-level `App` component, holding the phase
  (`loading`, `error`, `start`, `question`, `feedback`, `results`), the current question
  index, the answers given, and the countdown deadline. See [data-model.md](./data-model.md).
- **Rationale**: one reducer makes every transition explicit and testable by hand, and it is
  the natural place to enforce "each question is answered at most once" (FR-012): `ANSWER` and
  `TIMEOUT` are ignored unless the phase is `question` and the question index matches.
- **Alternatives considered**: several `useState` hooks (easy to get into inconsistent
  states); a state library (not justified under Principle II).

## R4. How is the 15-second countdown kept accurate?

- **Decision**: when a question is shown, store a deadline (`Date.now() + 15000`). A
  `setInterval` every 250 ms computes the remaining time from the deadline and dispatches
  `TIMEOUT` when it reaches zero. The interval is cleared when the phase leaves `question`.
  A `visibilitychange` listener re-checks the deadline when the tab becomes visible again.
- **Rationale**: counting timer ticks drifts and browsers slow timers in background tabs.
  Measuring against a deadline keeps "Time's up" between 15 and 16 seconds (SC-003) and
  keeps the countdown running in a background tab, as the spec's assumptions require.
- **Display**: whole seconds remaining (rounded up), plus a bar that shrinks with the
  remaining fraction. At 5 seconds or less the bar and number change to an urgent style
  (spec Story 2, scenario 5).
- **Alternatives considered**: `requestAnimationFrame` (paused in background tabs); a pure
  CSS animation for the bar (hard to keep in step with the logic, and to stop on answer).

## R5. Question data format and validation

- **Decision**: `site/questions.json` holds an object with a `title` and a `questions` array.
  Each question has an `id`, the `question` text, 3–4 `options`, and the `answer` written as
  the exact text of the correct option. Full rules in
  [contracts/questions.schema.json](./contracts/questions.schema.json).
- **Rationale**: writing the answer as text (rather than a number like `2`) is easier for a
  non-developer to edit and review. Validation in the app checks that the answer matches
  exactly one option, so typos are caught with a clear message (FR-018).
- **Loading**: `fetch('questions.json', { cache: 'no-cache' })` so edits show on the next
  load (SC-008). Any network, parsing or validation error moves the app to the `error`
  phase, which shows a readable message.
- **Alternatives considered**: `correctIndex` number (less readable, off-by-one risk);
  embedding the questions in `app.js` (forbidden by Principle III).

## R6. Accessibility approach

- **Decision**:
  - Options are real `<button>` elements in a list; Tab/Shift+Tab, Enter and Space work with
    no extra code. Number keys 1–4 also choose an option while a question is open (FR-013).
  - Focus is moved on purpose: to the question heading when a question appears, to the Next
    button after an answer or timeout, and to the score heading on the results screen.
  - One visually hidden `aria-live="polite"` region announces feedback, "Time's up" and the
    final score (FR-014). The countdown has `role="timer"` and is not announced every second.
  - Feedback shows text plus an icon (✓ / ✗ / ⏱) in addition to colour (FR-008).
  - A strong `:focus-visible` outline; colours chosen to meet WCAG 2.1 AA and checked with a
    contrast tool during manual verification.
  - `@media (prefers-reduced-motion: reduce)` turns off transitions (FR-019).
- **Rationale**: semantic HTML first, as the constitution requires; ARIA only for the live
  region and timer.

## R7. Layout and visual style

- **Decision**: mobile-first CSS in `site/styles.css`. A single centred card with
  `max-width: 40rem` on desktop, full width with comfortable padding on phones; options in a
  single column with large tap targets (at least 48 px high). Colours, spacing and type sizes
  are CSS custom properties. The system font stack is used (no web font).
- **Rationale**: one column works from 320 px to desktop without horizontal scrolling
  (FR-016); custom properties keep the look consistent across screens (FR-020); no web font
  means no extra dependency.

## R8. Deployment on Netlify

- **Decision**: the app lives in `site/`. A small `netlify.toml` sets `publish = "site"` and
  no build command.
- **Rationale**: the repository root also holds Spec Kit files (`.specify/`, `specs/`,
  `.claude/`); publishing only `site/` keeps them off the public site. The constitution
  allows a `netlify.toml` for settings like this.
- **Alternatives considered**: publishing the repository root (would expose the planning
  files); setting the publish folder only in the Netlify dashboard (works, but the setting is
  not visible in the repository).

## R9. Testing approach

- **Decision**: manual verification of every acceptance criterion, following
  [quickstart.md](./quickstart.md), in a desktop browser and a phone-sized viewport (browser
  device mode or a real phone), with a keyboard-only pass and a contrast check. Results are
  recorded in `tasks.md` / the checklist.
- **Rationale**: this is what Principle V requires. An automated test suite would need a
  package manager, which Principle II rules out for the project itself.
- **Local serving**: `python3 -m http.server` (or any static server) from `site/`, because
  `fetch` does not work from `file://`.
