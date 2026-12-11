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
      default:
        return h(LoadingScreen);
    }
  }

  ReactDOM.createRoot(document.getElementById('root')).render(h(App));
})();
