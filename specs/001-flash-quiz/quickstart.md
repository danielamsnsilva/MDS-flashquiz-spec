# Quickstart & Manual Validation: Flash Quiz

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

How to run Flash Quiz locally and check, by hand, that it meets the spec. Under constitution
Principle V, the feature is done only when every check below has been done and passed.

## Prerequisites

- A current desktop browser (Chrome, Firefox, Safari or Edge) with developer tools.
- Any static file server. Python 3's built-in server is used below.
- Optionally, a real phone on the same network.

## Run locally

From the repository root:

```bash
cd site
python3 -m http.server 8000
```

Open <http://localhost:8000>. Opening `index.html` directly from disk will not work, because
the browser blocks loading `questions.json` from a `file://` page.

## Validation scenarios

Record each as passed or failed in `tasks.md`. References point to the spec (FR/SC), the
[UI contract](./contracts/ui-contract.md) and the [data model](./data-model.md).

### V1. Full quiz and score (Story 1)

1. Load the page. Expect the start screen with the title and "8 questions · 15 seconds each";
   no countdown is running (FR-001).
2. Press **Start**. Expect "Question 1/8", the question, and 3–4 numbered options (FR-003/004).
3. Choose the correct option. Expect "✓ Correct!", the option marked correct, all options
   disabled, and a **Next** button (FR-007/008/009).
4. On the next question choose a wrong option. Expect "✗ Incorrect. The answer is …", the
   chosen option marked wrong and the correct one highlighted.
5. Continue to the end, counting your correct answers. Expect the progress to go up by one each
   time, and the last button to read **See results**.
6. Expect the results screen to show your exact count, e.g. "6 / 8 correct" (FR-010, SC-004).

### V2. Countdown and timeout (Story 2)

1. Start the quiz and watch the countdown start at 15s and count down once per second (FR-005).
2. At 5s or less, expect the urgent style.
3. Let it reach 0 using a stopwatch. Expect "⏱ Time's up! The answer is …" between 15 and 16
   seconds after the question appeared (SC-003), with the correct option highlighted.
4. Finish the quiz. Expect the timed-out question to count as wrong (FR-006).
5. Answer a question with time left. Expect the countdown to stop and the next question to
   start again at 15s.
6. On a question, switch to another tab for 20 seconds, then come back. Expect "Time's up".

### V3. Restart (Story 3)

1. From the results screen press **Restart**. Expect "Question 1/8" and 15s, without a page
   reload (FR-011).
2. Play through again with a different number of correct answers. Expect the new score only.

### V4. Edge cases

1. Click an option several times quickly, or press 1 then 2. Expect only the first choice to
   count (FR-012).
2. Try to answer at the moment the timer reaches 0. Expect a single result, never two.
3. Rotate a phone, or resize the window, mid-question. Expect the same question, time and
   progress (spec edge cases).
4. **Bad data**: temporarily edit `site/questions.json` (keep a copy) and reload after each:
   - break the JSON syntax → error screen;
   - remove questions so fewer than 8 remain → error screen;
   - give one question only 2 options → error screen naming that question;
   - change one `answer` so it matches no option → error screen naming that question;
   - rename the file → "could not load the questions" error screen.
   Restore the original file afterwards (FR-018).
5. Add a question with very long text and options. Expect it to wrap and stay readable at
   320 px.

### V5. Phone and desktop layout (Story 4)

In the browser's device mode, check widths **320, 375, 768 and 1440 px** (SC-006):

- No horizontal scrolling on any screen.
- Options are easy to tap (at least about 48 px tall).
- On desktop the card stays a comfortable width and is centred.
- The look is consistent across start, question, feedback and results screens (FR-020).

If possible, also play one full quiz on a real phone.

### V6. Keyboard only (Story 4)

Put the mouse away and play a full quiz (SC-005):

- Tab reaches every button; the focus outline is always clearly visible.
- Enter/Space and number keys 1–4 choose options.
- Focus moves to the question when it appears, to **Next** after answering, and to the score
  on the results screen. **Restart** works from the keyboard.

### V7. Accessibility checks

- **Contrast**: check text and button colours (including correct/incorrect states and the
  urgent countdown) with a contrast checker; all must meet WCAG 2.1 AA (SC-007).
- **Not colour alone**: feedback shows text and an icon as well as colour (FR-008).
- **Screen reader** (VoiceOver, NVDA or TalkBack, if available): feedback, "Time's up" and the
  final score are announced; the countdown is not read out every second (FR-014).
- **Reduced motion**: turn on the OS "reduce motion" setting; no transitions play (FR-019).

### V8. Editing questions (SC-008)

Change the text of one question in `site/questions.json`, reload, and expect the new text.
No other file needs changing.

### V9. Netlify deploy

1. Deploy the repository on Netlify (the `netlify.toml` publishes `site/` with no build
   command).
2. Open the live URL and repeat V1 quickly on phone and desktop.
3. Confirm that planning files such as `/specs/` are not reachable on the live site.

### V10. Look and feel (SC-009)

Show the app to 4 people on phone and desktop and ask them to rate the look from 1 to 5.
Pass if at least 3 rate it 4 or 5.
