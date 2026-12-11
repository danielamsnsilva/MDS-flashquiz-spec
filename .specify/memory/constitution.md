# FlashQuiz Constitution

## Core Principles

### I. Static Single-Page App, No Backend

FlashQuiz MUST be a single-page web application that runs entirely in the browser.

- There MUST be no server-side code, database, API or authentication service.
- The deployable output MUST be a set of static files that Netlify serves as-is.
- Any state that must persist between visits (for example, scores) MUST live in the browser,
  such as in `localStorage`, and MUST degrade gracefully if storage is unavailable.

Rationale: a static site is cheap to host, quick to deploy, and has no backend to break.

### II. Simplicity First (HTML/CSS/JS with React, No Build Step)

FlashQuiz MUST be built with HTML, CSS and JavaScript, using React as its only UI framework.
There MUST be no build step: the files in the repository are the files that are deployed.

- React and ReactDOM MUST be loaded as plain, pinned-version files by the page itself (a copy
  kept in the repository is preferred; a CDN link MUST name an exact version). No other UI
  framework (for example Vue, Svelte or Angular) may be added.
- Components MUST be written in plain JavaScript that browsers run directly (for example
  `React.createElement`, optionally under a short alias). No JSX, no TypeScript or other
  language that compiles to JavaScript, and no in-browser compiler such as Babel standalone.
- Styling MUST be plain CSS files. No CSS preprocessor, CSS framework or CSS-in-JS library.
- No build, compile, transpile or bundling step, and no package manager dependencies.
- No other third-party library, CDN script or web font (including React add-ons such as
  routers or state libraries) may be added without a recorded reason in the feature's
  `plan.md` that names the requirement it serves and why a few lines of plain code would not
  do. Any such addition MUST itself be a plain file loaded directly by the page.
- Prefer the smallest solution that meets the acceptance criteria; do not build for
  hypothetical future features (YAGNI).

Rationale: React gives a clear component and state model for the quiz screens, while having
no build step keeps the app easy to read, change and deploy as static files.

### III. Question Data in JSON

All quiz questions and answers MUST live in a JSON data file, separate from the code.

- Questions MUST NOT be hard-coded in HTML or JavaScript.
- The JSON structure MUST be documented (fields, types, required/optional) in the feature's
  design artifacts, and the app MUST handle a missing or malformed file with a clear on-screen
  message instead of a blank page.
- Adding, editing or removing questions MUST NOT require code changes.

Rationale: content can be changed without touching or risking the app logic.

### IV. Responsive and Accessible

FlashQuiz MUST work well on phone and desktop and MUST be usable without a mouse.

- Layouts MUST be usable without horizontal scrolling from 320 px wide up to desktop widths,
  with touch targets large enough to tap reliably.
- Every interactive action MUST be reachable and operable by keyboard alone, with a visible
  focus indicator and a logical focus order.
- Text and essential UI MUST meet WCAG 2.1 AA contrast (4.5:1 for normal text, 3:1 for large
  text and UI components).
- Use semantic HTML first; add ARIA only where native elements cannot express the meaning.
  Respect `prefers-reduced-motion` for any animation.

Rationale: learners use different devices and abilities; a quiz they cannot operate is useless.

### V. Manual Verification of Acceptance Criteria

No feature or task may be called done until every one of its acceptance criteria has been
checked by hand in a browser.

- Each acceptance criterion MUST be verified manually and recorded as passed (for example,
  ticked in the feature's checklist or `tasks.md`), including on a phone-sized viewport and with
  keyboard-only use where relevant.
- A criterion that fails or was not checked MUST be reported as such, not marked complete.
- Automated tests are welcome but do not replace this manual check.

Rationale: in a small app with no test suite required, a hands-on check is the quality gate.

## Technology & Deployment Constraints

- **Languages**: HTML5, CSS3, JavaScript (ES2015+ as supported by current evergreen browsers).
- **Framework**: React and ReactDOM, pinned to one exact version and loaded without a build
  step (see Principle II).
- **Structure**: a small number of static files (for example `index.html`, CSS, JS and the
  questions JSON) at a publish directory Netlify can serve without a build command.
- **Hosting**: Netlify static site with no build command. A `netlify.toml` is added only if
  needed for settings such as headers or redirects.
- **Local development**: because the app loads JSON with `fetch`, it MUST be tested through a
  local static server rather than opened via `file://`.
- **Browsers**: current versions of Chrome, Firefox, Safari and Edge, desktop and mobile.

## Development Workflow

- **Commits**: small and focused, one logical change each, with a descriptive message that says
  what changed and why (for example, `Add keyboard shortcut to reveal answer`).
- **Spec-driven flow**: features go through specify → plan → tasks → implement, and the plan's
  Constitution Check MUST confirm Principles I–V before implementation starts.
- **Definition of done**: all tasks complete, every acceptance criterion manually verified per
  Principle V, and the site works when served as static files.

## Governance

This constitution takes precedence over other project practices and guidance. Every spec, plan
and review MUST check compliance with it. Where a principle allows an exception (for example,
adding a library under Principle II), it MUST be justified in writing in the relevant `plan.md`;
principles stated as non-negotiable allow no exception except by amending this constitution.

- **Amendments**: proposed by editing this file with a Sync Impact Report, reviewed, and
  committed in a dedicated commit that explains the change.
- **Versioning**: semantic versioning. MAJOR for removing or redefining a principle, MINOR for
  adding a principle or section or materially expanding guidance, PATCH for clarifications and
  wording fixes.
- **Compliance review**: checked at the plan's Constitution Check gate and again before a
  feature is called done.

**Version**: 3.0.0 | **Ratified**: 2026-12-10 | **Last Amended**: 2026-12-11
