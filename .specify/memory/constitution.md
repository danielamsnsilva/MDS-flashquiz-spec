# FlashQuiz Constitution

## Core Principles

### I. Static Single-Page App, No Backend

FlashQuiz MUST be a single-page web application that runs entirely in the browser.

- There MUST be no server-side code, database, API or authentication service.
- The deployable output MUST be a set of static files that Netlify serves as-is.
- Any state that must persist between visits (for example, scores) MUST live in the browser,
  such as in `localStorage`, and MUST degrade gracefully if storage is unavailable.

Rationale: a static site is cheap to host, quick to deploy, and has no backend to break.

### II. Simplicity First (Plain HTML/CSS/JS)

FlashQuiz MUST use the same stack as the Flashcards app: plain HTML, CSS and JavaScript.

- No framework, build step, bundler or transpiler unless a written justification in the
  feature's `plan.md` (Complexity Tracking) shows that plain files cannot meet a requirement.
- No third-party library, CDN script or web font may be added without a recorded reason that
  names the requirement it serves and why a few lines of plain code would not do.
- Prefer the smallest solution that meets the acceptance criteria; do not build for
  hypothetical future features (YAGNI).

Rationale: few moving parts make the app easy to read, change and deploy.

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
  No TypeScript, preprocessors or frameworks unless justified under Principle II.
- **Structure**: a small number of static files (for example `index.html`, CSS, JS and the
  questions JSON) at a publish directory Netlify can serve without a build command.
- **Hosting**: Netlify static site. A `netlify.toml` or build command is added only if needed.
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
and review MUST check compliance with it, and any deviation (for example, adding a library or a
build step) MUST be justified in writing in the relevant `plan.md`.

- **Amendments**: proposed by editing this file with a Sync Impact Report, reviewed, and
  committed in a dedicated commit that explains the change.
- **Versioning**: semantic versioning. MAJOR for removing or redefining a principle, MINOR for
  adding a principle or section or materially expanding guidance, PATCH for clarifications and
  wording fixes.
- **Compliance review**: checked at the plan's Constitution Check gate and again before a
  feature is called done.

**Version**: 1.0.0 | **Ratified**: 2026-12-10 | **Last Amended**: 2026-12-10
