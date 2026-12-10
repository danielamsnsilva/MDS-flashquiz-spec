# Feature Specification: Flash Quiz

**Feature Branch**: `claude/youthful-ptolemy-gw0s5u`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Build "Flash Quiz", a quiz web app. A player answers at least 8 multiple-choice questions, one at a time, each with 3–4 options. Each question has a 15-second countdown; running out counts as a wrong answer. A progress indicator shows the current position (e.g. 3/8). After each answer the player gets immediate correct/incorrect feedback. At the end, a score screen shows the number of correct answers and a Restart button. It must look attractive and work well on phone and desktop."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Play through the quiz and see my score (Priority: P1)

A player opens Flash Quiz, starts the quiz, and is shown one multiple-choice question at a time.
For each question they pick one of the 3–4 options and immediately see whether they were right,
along with the correct answer if they were wrong. A progress indicator always shows which
question they are on (for example "3/8"). After the last question, a score screen shows how
many they answered correctly out of the total.

**Why this priority**: This is the core quiz loop. Without it there is no product; with it alone
the app is already a usable quiz.

**Independent Test**: Open the app, start the quiz, answer every question (some right, some
wrong) and confirm that feedback, progress and the final score are all correct.

**Acceptance Scenarios**:

1. **Given** the player is on the start screen, **When** they choose Start, **Then** the first
   question is shown with its options and the progress indicator reads "1/N", where N is the
   total number of questions (at least 8).
2. **Given** a question is shown, **When** the player selects the correct option, **Then** that
   option is marked as correct, a "Correct" message appears, and the other options can no
   longer be selected.
3. **Given** a question is shown, **When** the player selects a wrong option, **Then** that
   option is marked as incorrect, the correct option is highlighted, an "Incorrect" message
   appears, and no option can be selected any more.
4. **Given** feedback is showing for a question that is not the last, **When** the player chooses
   Next, **Then** the next question is shown and the progress indicator advances by one.
5. **Given** feedback is showing for the last question, **When** the player continues, **Then**
   the score screen shows the number of correct answers out of the total (for example
   "6 / 8 correct").

---

### User Story 2 - Answer against a 15-second countdown (Priority: P2)

Each question has a visible 15-second countdown. If the player does not answer in time, the
question counts as wrong, the correct answer is revealed, and they can continue to the next
question.

**Why this priority**: The countdown is what makes it a *flash* quiz, but the quiz is still
playable without it, so it comes after the core loop.

**Independent Test**: Start the quiz, leave a question unanswered, and confirm the countdown
reaches zero, the question is scored as wrong, and the correct answer is shown.

**Acceptance Scenarios**:

1. **Given** a new question is shown, **When** it appears, **Then** a countdown starts at 15
   seconds and visibly counts down once per second.
2. **Given** the countdown reaches 0 with no answer, **When** time runs out, **Then** a
   "Time's up" message appears, the correct option is highlighted, no option can be selected,
   and the question counts as incorrect in the final score.
3. **Given** the player answers before time runs out, **When** they select an option, **Then**
   the countdown stops and does not affect that question's result.
4. **Given** the player moves on to the next question, **When** it appears, **Then** the
   countdown restarts at 15 seconds.
5. **Given** 5 or fewer seconds remain, **When** the countdown continues, **Then** the countdown
   changes appearance to signal urgency.

---

### User Story 3 - Restart the quiz (Priority: P3)

From the score screen, the player can choose Restart to play the quiz again from the first
question with a fresh score.

**Why this priority**: Replaying matters for practice, but it is only useful once a full quiz
can be completed.

**Independent Test**: Finish a quiz, choose Restart, and confirm the quiz starts again at
question 1 with progress "1/N", a full countdown, and a score that starts from zero.

**Acceptance Scenarios**:

1. **Given** the score screen is shown, **When** the player chooses Restart, **Then** the first
   question is shown with progress "1/N" and a fresh 15-second countdown.
2. **Given** the player has restarted, **When** they finish the quiz again, **Then** the score
   reflects only the answers from the new attempt.

---

### User Story 4 - Comfortable on phone, desktop and keyboard (Priority: P4)

The player can play the whole quiz on a phone or a desktop browser, with a clean, attractive
look, and can play it entirely with the keyboard.

**Why this priority**: It is required for the product to be finished, but it refines the
experience of stories 1–3 rather than adding new behaviour.

**Independent Test**: Play a full quiz on a phone-sized screen with touch, then on a desktop
with only the keyboard, and confirm everything is readable, reachable and works.

**Acceptance Scenarios**:

1. **Given** a screen 320 px wide, **When** any screen of the quiz is shown, **Then** all content
   fits without horizontal scrolling and options are large enough to tap reliably.
2. **Given** a desktop browser, **When** the quiz is shown, **Then** the content stays at a
   comfortable reading width and does not stretch across the whole screen.
3. **Given** a keyboard-only player, **When** they play a full quiz, **Then** they can start,
   choose each answer, move to the next question and restart using only the keyboard, and the
   focused element is always clearly visible.
4. **Given** feedback is shown, **When** the player reads it, **Then** correct/incorrect is
   conveyed by text and an icon as well as colour.

---

### Edge Cases

- **Answer at the last moment**: if the player selects an option at the same moment the
  countdown ends, only the first of the two events counts; the question is never scored twice.
- **Repeated clicks or key presses**: after the first answer, further clicks or key presses on
  options are ignored for that question.
- **Question data cannot be loaded or is invalid**: the player sees a clear message explaining
  the quiz could not be loaded, instead of a blank or broken page.
- **Fewer than 8 valid questions, or a question without 3–4 options and exactly one correct
  answer**: treated as invalid content; a clear message is shown instead of starting the quiz.
- **Long question or option text**: text wraps onto multiple lines and stays fully readable on a
  narrow phone screen.
- **Player switches tab or app mid-question**: the countdown keeps running, so returning after
  time ran out shows the "Time's up" state.
- **Screen rotation or window resize mid-quiz**: the layout adapts and the current question,
  countdown and score are kept.
- **Reduced motion preference**: animations are minimised or removed; the countdown still
  shows the remaining time.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The app MUST show a start screen with the quiz name and a Start action; the first
  question and its countdown MUST NOT begin until the player chooses Start.
- **FR-002**: The quiz MUST contain at least 8 questions, shown one at a time in the order they
  appear in the question data.
- **FR-003**: Each question MUST show its text and 3 or 4 answer options, exactly one of which
  is correct.
- **FR-004**: The app MUST show a progress indicator in the form "current/total" (for example
  "3/8") on every question.
- **FR-005**: Each question MUST have a 15-second countdown that starts when the question is
  shown and is displayed as a number of seconds and a visual indicator.
- **FR-006**: When the countdown reaches zero without an answer, the app MUST score the question
  as incorrect, show a "Time's up" message, and reveal the correct option.
- **FR-007**: When the player selects an option, the app MUST immediately (within half a second)
  stop the countdown, lock all options, and show whether the answer was correct; on a wrong
  answer it MUST also reveal the correct option.
- **FR-008**: Feedback MUST be conveyed by text and an icon in addition to colour.
- **FR-009**: After feedback, the app MUST offer a Next action (labelled to show results after the
  final question) and MUST NOT move on until the player chooses it.
- **FR-010**: After the last question, the app MUST show a score screen with the number of correct
  answers out of the total, and a Restart action.
- **FR-011**: Restart MUST begin a new attempt at question 1 with the score reset to zero and a
  fresh countdown, without reloading the page.
- **FR-012**: Each question MUST be answered at most once; additional selections after the first
  answer or after time runs out MUST be ignored.
- **FR-013**: Every action (Start, choose an option, Next, Restart) MUST be operable by keyboard
  alone, with a clearly visible focus indicator. The app SHOULD also accept the number keys
  1–4 to choose the matching option.
- **FR-014**: Feedback, "Time's up" and the final score MUST be announced to screen reader users;
  the countdown MUST NOT be announced every second.
- **FR-015**: All text and essential interface elements MUST meet WCAG 2.1 AA contrast.
- **FR-016**: The layout MUST work without horizontal scrolling from 320 px wide phones to desktop
  screens, and MUST adapt when the screen is rotated or resized.
- **FR-017**: Questions, options and correct answers MUST come from a separate, editable question
  data file, so content can change without changing the app.
- **FR-018**: If the question data cannot be loaded or does not meet FR-002/FR-003, the app MUST
  show a clear, readable error message instead of the quiz.
- **FR-019**: When the player has asked for reduced motion, the app MUST minimise or remove
  animations.
- **FR-020**: The app MUST have a consistent, polished visual style (colour palette, typography,
  spacing) across the start, question, feedback and score screens.

### Key Entities

- **Question**: one quiz item. Has the question text, 3–4 answer options, and which option is
  correct. Ordered within the quiz.
- **Answer option**: one possible answer to a question, shown as selectable text.
- **Quiz attempt**: one play-through from Start (or Restart) to the score screen. Tracks the
  current question position, which questions were answered correctly, and the final score. It
  exists only while the page is open.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time player can go from opening the app to seeing their score for an
  8-question quiz in under 3 minutes, without any instructions.
- **SC-002**: Feedback appears within half a second of selecting an answer, every time.
- **SC-003**: An unanswered question is marked "Time's up" between 15 and 16 seconds after it
  appears.
- **SC-004**: In manual testing, the final score matches the number of questions answered
  correctly in 100% of attempts, including attempts with timeouts and after Restart.
- **SC-005**: 100% of quiz actions can be completed with the keyboard alone.
- **SC-006**: Every screen is fully usable without horizontal scrolling at 320 px, 375 px,
  768 px and 1440 px wide.
- **SC-007**: All text passes WCAG 2.1 AA contrast when checked with a contrast tool.
- **SC-008**: A question can be added or edited by changing only the question data file, and the
  change appears the next time the app is loaded.
- **SC-009**: In an informal review, at least 3 out of 4 people rate the look as attractive
  (4 or 5 on a 5-point scale) on both phone and desktop.

## Assumptions

- The quiz is single-player and anonymous: no accounts, no leaderboard, and scores are not saved
  after the page is closed.
- The quiz uses every question in the data file, in file order; options appear in the order
  given. Shuffling questions or options is out of scope for this version.
- The first version ships with exactly 8 general-knowledge questions written by the project
  owner; the subject of the questions does not affect the app's behaviour.
- After each answer the player moves on with a Next action rather than an automatic delay,
  so they have time to read feedback; this also suits keyboard and screen reader users.
  The countdown does not run while feedback is showing.
- Restart goes straight to question 1, skipping the start screen.
- The countdown keeps running if the player switches tab, to keep the 15-second rule fair.
- The quiz is in English only.
- The app runs in current versions of the main desktop and mobile browsers and needs an internet
  connection only to load the page the first time.
