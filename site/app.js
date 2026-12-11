/*
 * Flash Quiz
 * Plain JavaScript + React 18 (UMD globals), no JSX and no build step.
 * See specs/001-flash-quiz/ for the spec, plan, data model and UI contract.
 */
(function () {
  'use strict';

  var h = React.createElement;
  var useEffect = React.useEffect;
  var useReducer = React.useReducer;
  var useRef = React.useRef;
  var useState = React.useState;
  var useLayoutEffect = React.useLayoutEffect;

  var TIME_LIMIT_MS = 15000;
  var MIN_QUESTIONS = 8;
  var MIN_OPTIONS = 3;
  var MAX_OPTIONS = 4;

  /* ------------------------------------------------------------------ *
   * Screen reader announcements (polite live region in index.html)      *
   * ------------------------------------------------------------------ */
  function announce(message) {
    var region = document.getElementById('announcer');
    if (!region) return;
    // Clear first so the same message is read again if repeated.
    region.textContent = '';
    window.setTimeout(function () {
      region.textContent = message;
    }, 50);
  }

  /* ------------------------------------------------------------------ *
   * Question data validation (data-model.md: Quiz, Question)            *
   * ------------------------------------------------------------------ */
  function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
  }

  function fail(message) {
    return { ok: false, message: message };
  }

  function validateQuiz(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return fail('The question file must contain a JSON object with a "title" and "questions".');
    }
    if (!isNonEmptyString(data.title)) {
      return fail('The quiz needs a "title".');
    }
    if (!Array.isArray(data.questions)) {
      return fail('The quiz needs a "questions" list.');
    }
    if (data.questions.length < MIN_QUESTIONS) {
      return fail('The quiz needs at least ' + MIN_QUESTIONS + ' questions, but the file has ' +
        data.questions.length + '.');
    }

    var seenIds = {};
    for (var i = 0; i < data.questions.length; i++) {
      var q = data.questions[i];
      var label = 'Question ' + (i + 1);
      if (!q || typeof q !== 'object') {
        return fail(label + ' is not a valid question.');
      }
      if (!isNonEmptyString(q.id)) {
        return fail(label + ' needs an "id".');
      }
      label = 'Question "' + q.id + '"';
      if (seenIds[q.id]) {
        return fail(label + ': the id is used more than once.');
      }
      seenIds[q.id] = true;
      if (!isNonEmptyString(q.question)) {
        return fail(label + ' needs "question" text.');
      }
      if (!Array.isArray(q.options) || q.options.length < MIN_OPTIONS || q.options.length > MAX_OPTIONS) {
        return fail(label + ' must have ' + MIN_OPTIONS + ' or ' + MAX_OPTIONS + ' options.');
      }
      for (var j = 0; j < q.options.length; j++) {
        if (!isNonEmptyString(q.options[j])) {
          return fail(label + ': option ' + (j + 1) + ' is empty.');
        }
        if (q.options.indexOf(q.options[j]) !== j) {
          return fail(label + ': the option "' + q.options[j] + '" appears more than once.');
        }
      }
      if (!isNonEmptyString(q.answer)) {
        return fail(label + ' needs an "answer".');
      }
      if (q.options.indexOf(q.answer) === -1) {
        return fail(label + ': the answer "' + q.answer + '" is not one of the options.');
      }
    }

    return {
      ok: true,
      quiz: {
        title: data.title,
        questions: data.questions.map(function (q) {
          return { id: q.id, question: q.question, options: q.options.slice(), answer: q.answer };
        })
      }
    };
  }

  /* ------------------------------------------------------------------ *
   * Quiz attempt state (data-model.md: Attempt, Result, transitions)    *
   * Actions not allowed in the current phase are ignored, so a question *
   * can never be scored twice.                                          *
   * ------------------------------------------------------------------ */
  var initialState = {
    phase: 'loading',
    quiz: null,
    error: null,
    index: 0,
    deadline: null,
    results: []
  };

  function reducer(state, action) {
    switch (action.type) {
      case 'LOADED':
        if (state.phase !== 'loading') return state;
        if (!action.validation.ok) {
          return Object.assign({}, state, { phase: 'error', error: action.validation.message });
        }
        return Object.assign({}, state, { phase: 'start', quiz: action.validation.quiz });

      case 'LOAD_FAILED':
        if (state.phase !== 'loading') return state;
        return Object.assign({}, state, { phase: 'error', error: action.message });

      case 'START':
        if (state.phase !== 'start') return state;
        return Object.assign({}, state, {
          phase: 'question',
          index: 0,
          results: [],
          deadline: action.now + TIME_LIMIT_MS
        });

      case 'ANSWER': {
        if (state.phase !== 'question') return state;
        var question = state.quiz.questions[state.index];
        var result = {
          questionId: question.id,
          chosen: action.option,
          correct: action.option === question.answer
        };
        return Object.assign({}, state, {
          phase: 'feedback',
          deadline: null,
          results: state.results.concat([result])
        });
      }

      case 'TIMEOUT': {
        // Ignored unless the same question is still open.
        if (state.phase !== 'question' || action.index !== state.index) return state;
        var timedOut = state.quiz.questions[state.index];
        return Object.assign({}, state, {
          phase: 'feedback',
          deadline: null,
          results: state.results.concat([{ questionId: timedOut.id, chosen: null, correct: false }])
        });
      }

      case 'NEXT': {
        if (state.phase !== 'feedback') return state;
        var isLast = state.index >= state.quiz.questions.length - 1;
        if (isLast) {
          return Object.assign({}, state, { phase: 'results' });
        }
        return Object.assign({}, state, {
          phase: 'question',
          index: state.index + 1,
          deadline: action.now + TIME_LIMIT_MS
        });
      }

      case 'RESTART':
        // Straight back to question 1 with a fresh score (skips the start screen).
        if (state.phase !== 'results') return state;
        return Object.assign({}, state, {
          phase: 'question',
          index: 0,
          results: [],
          deadline: action.now + TIME_LIMIT_MS
        });

      default:
        return state;
    }
  }

  /* ------------------------------------------------------------------ *
   * Screens                                                             *
   * ------------------------------------------------------------------ */
  function LoadingScreen() {
    return h('div', { className: 'card', 'aria-busy': 'true' },
      h('p', { className: 'muted' }, 'Loading questions…')
    );
  }

  function ErrorScreen(props) {
    useEffect(function () {
      announce('The quiz couldn’t be loaded. ' + props.message);
    }, [props.message]);

    return h('div', { className: 'card' },
      h('h1', { className: 'status-title' }, 'The quiz couldn’t be loaded'),
      h('p', { className: 'error-message' }, props.message),
      h('p', { className: 'muted' }, 'Please try again later.')
    );
  }

  function StartScreen(props) {
    var startRef = useRef(null);
    useEffect(function () {
      if (startRef.current) startRef.current.focus();
    }, []);

    var count = props.quiz.questions.length;
    return h('div', { className: 'card card--center' },
      h('p', { className: 'logo', 'aria-hidden': 'true' }, '⚡'),
      h('h1', { className: 'title' }, props.quiz.title),
      h('p', { className: 'muted' },
        count + ' questions · ' + (TIME_LIMIT_MS / 1000) + ' seconds each'),
      h('button', {
        ref: startRef,
        type: 'button',
        className: 'btn btn--large',
        onClick: function () { props.dispatch({ type: 'START', now: Date.now() }); }
      }, 'Start')
    );
  }

  function ProgressBar(props) {
    var current = props.index + 1;
    return h('div', { className: 'progress' },
      h('p', { className: 'progress__label' },
        'Question ',
        h('strong', null, current + '/' + props.total)
      ),
      h('div', { className: 'progress__track', 'aria-hidden': 'true' },
        h('div', {
          className: 'progress__fill',
          style: { width: (current / props.total) * 100 + '%' }
        })
      )
    );
  }

  function feedbackFor(result, answer) {
    if (result.chosen === null) {
      return { kind: 'timeout', icon: '⏱', text: 'Time’s up! The answer is ' + answer + '.' };
    }
    if (result.correct) {
      return { kind: 'correct', icon: '✓', text: 'Correct!' };
    }
    return { kind: 'incorrect', icon: '✗', text: 'Incorrect. The answer is ' + answer + '.' };
  }

  /* ------------------------------------------------------------------ *
   * Countdown (research.md R4): measured against a deadline, so it      *
   * stays accurate when timers are slowed, e.g. in a background tab.    *
   * When the deadline is cleared, the last value stays frozen.          *
   * ------------------------------------------------------------------ */
  function useCountdown(deadline, onTimeout) {
    var remainingState = useState(TIME_LIMIT_MS);
    var remaining = remainingState[0];
    var setRemaining = remainingState[1];
    var onTimeoutRef = useRef(onTimeout);
    onTimeoutRef.current = onTimeout;

    useLayoutEffect(function () {
      if (deadline === null) return undefined;
      var fired = false;

      function tick() {
        var left = Math.max(0, deadline - Date.now());
        setRemaining(left);
        if (left === 0 && !fired) {
          fired = true;
          onTimeoutRef.current();
        }
      }

      tick();
      var intervalId = window.setInterval(tick, 250);
      document.addEventListener('visibilitychange', tick);
      return function () {
        window.clearInterval(intervalId);
        document.removeEventListener('visibilitychange', tick);
      };
    }, [deadline]);

    return remaining;
  }

  function Countdown(props) {
    var seconds = Math.ceil(props.remaining / 1000);
    var urgent = seconds <= 5;
    var fraction = props.remaining / TIME_LIMIT_MS;
    return h('div', {
      className: 'countdown' + (urgent ? ' countdown--urgent' : ''),
      role: 'timer',
      'aria-live': 'off'
    },
      h('span', { className: 'countdown__icon', 'aria-hidden': 'true' }, '⏱'),
      h('span', { className: 'countdown__value' }, seconds + 's'),
      h('span', { className: 'visually-hidden' }, ' left'),
      h('span', { className: 'countdown__track', 'aria-hidden': 'true' },
        h('span', {
          className: 'countdown__fill',
          style: { transform: 'scaleX(' + fraction + ')' }
        })
      )
    );
  }

  function QuestionScreen(props) {
    var state = props.state;
    var dispatch = props.dispatch;
    var questions = state.quiz.questions;
    var question = questions[state.index];
    var answered = state.phase === 'feedback';
    var result = answered ? state.results[state.results.length - 1] : null;
    var feedback = answered ? feedbackFor(result, question.answer) : null;
    var isLast = state.index === questions.length - 1;

    var headingRef = useRef(null);
    var nextRef = useRef(null);
    var remaining = useCountdown(state.deadline, function () {
      dispatch({ type: 'TIMEOUT', index: state.index });
    });

    // Move focus to the question when it appears, and to Next after answering.
    useEffect(function () {
      if (headingRef.current) headingRef.current.focus();
    }, [state.index]);

    // Number keys 1-4 choose the matching option while the question is open.
    useEffect(function () {
      if (answered) return undefined;
      function onKeyDown(event) {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        var n = parseInt(event.key, 10);
        if (!(n >= 1 && n <= question.options.length)) return;
        event.preventDefault();
        dispatch({ type: 'ANSWER', option: question.options[n - 1] });
      }
      document.addEventListener('keydown', onKeyDown);
      return function () {
        document.removeEventListener('keydown', onKeyDown);
      };
    }, [answered, question, dispatch]);

    useEffect(function () {
      if (!answered) return;
      announce(feedback.text);
      if (nextRef.current) nextRef.current.focus();
    }, [answered, state.index]);

    var options = question.options.map(function (option, i) {
      var classes = ['option'];
      var marker = null;
      if (answered) {
        if (option === question.answer) {
          classes.push('option--correct');
          marker = '✓';
        } else if (option === result.chosen) {
          classes.push('option--incorrect');
          marker = '✗';
        } else {
          classes.push('option--dimmed');
        }
      }
      var stateText = marker === '✓' ? ' (correct answer)'
        : marker === '✗' ? ' (your answer, incorrect)' : '';

      return h('li', { key: question.id + '-' + i },
        h('button', {
          type: 'button',
          className: classes.join(' '),
          disabled: answered,
          onClick: function () { dispatch({ type: 'ANSWER', option: option }); }
        },
          h('span', { className: 'option__key', 'aria-hidden': 'true' }, String(i + 1)),
          h('span', { className: 'option__text' }, option),
          marker ? h('span', { className: 'option__mark', 'aria-hidden': 'true' }, marker) : null,
          stateText ? h('span', { className: 'visually-hidden' }, stateText) : null
        )
      );
    });

    return h('div', { className: 'card' },
      h('div', { className: 'card__top' },
        h(ProgressBar, { index: state.index, total: questions.length }),
        h(Countdown, { remaining: remaining })
      ),
      h('h1', {
        key: question.id,
        ref: headingRef,
        tabIndex: -1,
        className: 'question'
      }, question.question),
      h('ol', { className: 'options' }, options),
      answered
        ? h('div', { className: 'feedback feedback--' + feedback.kind },
            h('p', { className: 'feedback__text' },
              h('span', { className: 'feedback__icon', 'aria-hidden': 'true' }, feedback.icon),
              ' ',
              feedback.text
            ),
            h('button', {
              ref: nextRef,
              type: 'button',
              className: 'btn',
              onClick: function () { dispatch({ type: 'NEXT', now: Date.now() }); }
            }, isLast ? 'See results' : 'Next')
          )
        : null
    );
  }

  function scoreMessage(score, total) {
    var ratio = total ? score / total : 0;
    if (ratio >= 7 / 8) return 'Great job!';
    if (ratio >= 4 / 8) return 'Nice work!';
    return 'Keep practising!';
  }

  function ResultsScreen(props) {
    var state = props.state;
    var total = state.quiz.questions.length;
    var score = state.results.filter(function (r) { return r.correct; }).length;
    var headingRef = useRef(null);

    useEffect(function () {
      if (headingRef.current) headingRef.current.focus();
      announce('You scored ' + score + ' out of ' + total + '.');
    }, []);

    return h('div', { className: 'card card--center' },
      h('h1', { ref: headingRef, tabIndex: -1, className: 'title' }, 'Your score'),
      h('p', { className: 'score' },
        h('span', { className: 'score__value' }, score + ' / ' + total),
        h('span', { className: 'score__label' }, ' correct')
      ),
      h('p', { className: 'score__message' }, scoreMessage(score, total)),
      h('button', {
        type: 'button',
        className: 'btn btn--large',
        onClick: function () { props.dispatch({ type: 'RESTART', now: Date.now() }); }
      }, '\u21BB Restart')
    );
  }

  /* ------------------------------------------------------------------ *
   * App                                                                 *
   * ------------------------------------------------------------------ */
  function App() {
    var stateAndDispatch = useReducer(reducer, initialState);
    var state = stateAndDispatch[0];
    var dispatch = stateAndDispatch[1];

    // Load and validate the question data once.
    useEffect(function () {
      var cancelled = false;
      fetch('questions.json', { cache: 'no-cache' })
        .then(function (response) {
          if (!response.ok) {
            throw new Error('Could not load the questions (HTTP ' + response.status + ').');
          }
          return response.json().catch(function () {
            throw new Error('The question file is not valid JSON.');
          });
        })
        .then(function (data) {
          if (!cancelled) dispatch({ type: 'LOADED', validation: validateQuiz(data) });
        })
        .catch(function (err) {
          if (cancelled) return;
          var message = err && err.message && err.message.indexOf('question') !== -1
            ? err.message
            : 'Could not load the questions. Check your connection and reload the page.';
          dispatch({ type: 'LOAD_FAILED', message: message });
        });
      return function () {
        cancelled = true;
      };
    }, []);

    switch (state.phase) {
      case 'error':
        return h(ErrorScreen, { message: state.error });
      case 'start':
        return h(StartScreen, { quiz: state.quiz, dispatch: dispatch });
      case 'question':
      case 'feedback':
        return h(QuestionScreen, { state: state, dispatch: dispatch });
      case 'results':
        return h(ResultsScreen, { state: state, dispatch: dispatch });
      default:
        return h(LoadingScreen);
    }
  }

  ReactDOM.createRoot(document.getElementById('root')).render(h(App));
})();
