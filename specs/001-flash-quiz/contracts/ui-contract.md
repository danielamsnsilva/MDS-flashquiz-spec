# UI Contract: Flash Quiz

**Feature**: [spec.md](../spec.md) | **Data model**: [data-model.md](../data-model.md)

What the player sees and can do on each screen, including keyboard behaviour and what is
announced to screen readers. Each screen corresponds to a `phase` in the data model.

## Common to every screen

- One centred card, full width on phones, at most about 40rem wide on desktop. No horizontal
  scrolling from 320 px wide (FR-016).
- All actions are `<button>` elements, reachable with Tab and activated with Enter or Space,
  with a clearly visible focus outline (FR-013).
- A visually hidden polite live region is present on the page for announcements (FR-014).
- With reduced motion requested, no transitions or animations run (FR-019).

## Screens

### Loading (`loading`)

| Element | Content |
|---------|---------|
| Message | "Loading questions…" |

### Error (`error`)

| Element | Content |
|---------|---------|
| Heading | "The quiz couldn't be loaded" |
| Message | The specific problem, e.g. a failed download or the first validation error (FR-018). |

Announced: the heading and message. No actions.

### Start (`start`)

| Element | Content |
|---------|---------|
| Heading | Quiz `title` |
| Text | Number of questions and the time limit, e.g. "8 questions · 15 seconds each". |
| Button | **Start** (receives focus) |

Start → Question 1 (FR-001). The countdown does not run on this screen.

### Question (`question`)

| Element | Content |
|---------|---------|
| Progress | "Question 3/8" text and a matching progress bar (FR-004). |
| Countdown | Whole seconds left, e.g. "12s", plus a shrinking bar; `role="timer"`, not announced every second. At ≤ 5 s it switches to the urgent style (FR-005). |
| Heading | The question text (receives focus when the question appears, `tabindex="-1"`). |
| Options | 3–4 buttons, each prefixed with its number 1–4. |

Keyboard: Tab between options, Enter/Space to choose; number keys **1–4** choose the matching
option (FR-013). Choosing an option → Feedback. Countdown reaching 0 → Feedback (timeout).

### Feedback (`feedback`)

Same question layout, with:

| Element | Correct answer | Wrong answer | Time ran out |
|---------|----------------|--------------|--------------|
| Chosen option | Marked correct: green + ✓ | Marked wrong: red + ✗ | – |
| Correct option | (same as chosen) | Highlighted green + ✓ | Highlighted green + ✓ |
| Message | "✓ Correct!" | "✗ Incorrect. The answer is *X*." | "⏱ Time's up! The answer is *X*." |
| Countdown | Stopped where it was | Stopped where it was | Shows 0s |
| Button | **Next** (or **See results** after the last question); receives focus |

- All option buttons are disabled; extra clicks and number keys are ignored (FR-012).
- Correct/incorrect is shown by text and icon, not only colour (FR-008).
- Announced: the message.

### Results (`results`)

| Element | Content |
|---------|---------|
| Heading | "Your score" (receives focus) |
| Score | "6 / 8 correct" (FR-010) |
| Text | A short line depending on score, e.g. "Great job!" for 7–8, "Nice work!" for 4–6, "Keep practising!" for 0–3. |
| Button | **Restart** |

Announced: "You scored 6 out of 8." Restart → Question 1 with score reset and a fresh
countdown, without reloading the page (FR-011).
