# Data Model: Flash Quiz

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-11

There are two kinds of data: the **question data** that the project owner edits
(`site/questions.json`), and the **quiz attempt** state that exists only in memory while the
page is open. Nothing is stored on a server or in the browser between visits.

## Question data (from `questions.json`)

### Quiz

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `title` | string | yes | Non-empty. Shown on the start screen. |
| `questions` | array of Question | yes | At least 8 items (FR-002). Shown in this order. |

### Question

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `id` | string | yes | Non-empty, unique within the quiz. Used as a React key and in error messages. |
| `question` | string | yes | Non-empty, after trimming spaces. |
| `options` | array of string | yes | 3 or 4 items (FR-003); each non-empty; no two the same. Shown in this order. |
| `answer` | string | yes | Must equal exactly one item in `options` (exactly one correct answer). |

Formal definition: [contracts/questions.schema.json](./contracts/questions.schema.json).

### Validation behaviour

The app validates the file after loading it. If any rule fails, the app shows the error
screen (FR-018) with a short message naming the first problem found, for example
`Question "q5": the answer "Mars" is not one of the options.` The quiz does not start with
partially valid data.

## Quiz attempt (in memory)

Held in one reducer in the `App` component.

| Field | Type | Meaning |
|-------|------|---------|
| `phase` | `'loading'` \| `'error'` \| `'start'` \| `'question'` \| `'feedback'` \| `'results'` | Which screen is shown. |
| `quiz` | Quiz \| null | The validated question data. |
| `error` | string \| null | Message for the error screen. |
| `index` | number | 0-based position of the current question. Progress shows `index + 1` / `questions.length`. |
| `deadline` | number \| null | Time (ms since epoch) when the current question times out; set on entering `question`. |
| `results` | array of Result | One entry per answered or timed-out question, in order. |

### Result

| Field | Type | Meaning |
|-------|------|---------|
| `questionId` | string | Which question. |
| `chosen` | string \| null | The option text chosen, or `null` if time ran out. |
| `correct` | boolean | `true` only if `chosen === answer`. Timeouts are always `false` (FR-006). |

**Derived**: score = number of results with `correct === true`.

## State transitions

```text
            LOADED(valid)                START
 loading ─────────────────▶ start ───────────────▶ question ◀──────────────┐
    │                                                │   │                 │
    │ LOADED(invalid) / LOAD_FAILED       ANSWER(opt) │   │ TIMEOUT        │ NEXT
    ▼                                                ▼   ▼   (not last)    │
  error                                            feedback ───────────────┘
                                                      │
                                                      │ NEXT (last question)
                                                      ▼
                    RESTART (index = 0, results = [])
 question ◀────────────────────────────────────── results
```

| Action | Allowed in phase | Effect |
|--------|------------------|--------|
| `LOADED` | `loading` | Valid data → `start` with `quiz` set. Invalid → `error` with message. |
| `LOAD_FAILED` | `loading` | → `error` with a "could not load the questions" message. |
| `START` | `start` | → `question`, `index = 0`, `results = []`, new `deadline`. |
| `ANSWER(option)` | `question` only | Appends a Result with `chosen = option`; → `feedback`. |
| `TIMEOUT` | `question` only | Appends a Result with `chosen = null`, `correct = false`; → `feedback`. |
| `NEXT` | `feedback` | Not last: `index + 1`, new `deadline`, → `question`. Last: → `results`. |
| `RESTART` | `results` | → `question`, `index = 0`, `results = []`, new `deadline` (skips the start screen). |

Any action dispatched in a phase where it is not allowed is ignored. This is what guarantees
that a question is scored once even if an answer and the timeout arrive together, or the
player clicks several times (FR-012, spec edge cases).
