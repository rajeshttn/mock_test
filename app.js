// MCQ Mock Test – Application

/**
 * Storage Module
 * Wraps localStorage access with consistent key names and error handling.
 * All localStorage calls are wrapped in try/catch for QuotaExceededError and SecurityError.
 */
const Storage = {
  KEYS: {
    QUESTIONS: 'mcq_test_questions',
    TIME_LIMIT: 'mcq_test_time_limit',
    INSTRUCTIONS: 'mcq_test_instructions',
    SESSION_ANSWERS: 'mcq_test_session_answers',
    SESSION_REMAINING: 'mcq_test_session_remaining'
  },

  /**
   * Saves questions array to localStorage.
   * @param {Array<Question>} questions
   * @returns {{ success: boolean, error?: string }}
   */
  saveQuestions(questions) {
    try {
      localStorage.setItem(this.KEYS.QUESTIONS, JSON.stringify(questions));
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  /**
   * Retrieves questions from localStorage.
   * @returns {Array<Question>|null}
   */
  getQuestions() {
    try {
      const data = localStorage.getItem(this.KEYS.QUESTIONS);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  /**
   * Saves time limit to localStorage.
   * @param {number} minutes
   * @returns {{ success: boolean, error?: string }}
   */
  saveTimeLimit(minutes) {
    try {
      localStorage.setItem(this.KEYS.TIME_LIMIT, JSON.stringify(minutes));
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  /**
   * Retrieves time limit from localStorage.
   * @returns {number} Time limit in minutes, defaults to 30
   */
  getTimeLimit() {
    try {
      const data = localStorage.getItem(this.KEYS.TIME_LIMIT);
      return data ? JSON.parse(data) : 30;
    } catch (e) {
      return 30;
    }
  },

  /**
   * Checks if localStorage is available by performing a write/read/delete test.
   * @returns {boolean}
   */
  isAvailable() {
    try {
      const testKey = '__storage_test__';
      localStorage.setItem(testKey, 'test');
      const result = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);
      return result === 'test';
    } catch (e) {
      return false;
    }
  },

  saveInstructions(text) {
    try {
      localStorage.setItem(this.KEYS.INSTRUCTIONS, text);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  getInstructions() {
    try {
      return localStorage.getItem(this.KEYS.INSTRUCTIONS) || '';
    } catch (e) {
      return '';
    }
  },

  saveSessionAnswers(answers) {
    try {
      localStorage.setItem(this.KEYS.SESSION_ANSWERS, JSON.stringify(answers));
    } catch (e) { /* ignore */ }
  },

  getSessionAnswers() {
    try {
      var data = localStorage.getItem(this.KEYS.SESSION_ANSWERS);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  saveSessionRemaining(seconds) {
    try {
      localStorage.setItem(this.KEYS.SESSION_REMAINING, JSON.stringify(seconds));
    } catch (e) { /* ignore */ }
  },

  getSessionRemaining() {
    try {
      var data = localStorage.getItem(this.KEYS.SESSION_REMAINING);
      return data !== null ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },

  clearSession() {
    try {
      localStorage.removeItem(this.KEYS.SESSION_ANSWERS);
      localStorage.removeItem(this.KEYS.SESSION_REMAINING);
    } catch (e) { /* ignore */ }
  }
};


/**
 * Validation Module
 * Parses and validates Question_JSON input and time limit configuration.
 * Returns structured error messages so the admin can fix all issues in one pass.
 */
const Validation = {
  /**
   * Parses a JSON string and validates the question structure.
   * Collects ALL errors (not just the first) so admin can fix in one pass.
   * @param {string} jsonString - Raw JSON input from admin
   * @returns {{ valid: boolean, questions?: Array<Question>, errors?: string[] }}
   */
  validateQuestionJSON(jsonString) {
    let parsed;
    try {
      parsed = JSON.parse(jsonString);
    } catch (e) {
      return { valid: false, errors: ['Invalid JSON: ' + e.message] };
    }

    if (!Array.isArray(parsed)) {
      return { valid: false, errors: ['Input must be an array of questions'] };
    }

    const errors = [];
    for (let i = 0; i < parsed.length; i++) {
      const result = this.validateQuestion(parsed[i], i);
      if (!result.valid) {
        errors.push(...result.errors);
      }
    }

    if (errors.length > 0) {
      return { valid: false, errors: errors };
    }

    return { valid: true, questions: parsed };
  },

  /**
   * Validates a single question object.
   * @param {Object} question - A question object
   * @param {number} index - The question's index in the array
   * @returns {{ valid: boolean, errors?: string[] }}
   */
  validateQuestion(question, index) {
    const errors = [];

    if (typeof question !== 'object' || question === null || Array.isArray(question)) {
      return { valid: false, errors: ['Question ' + index + ': must be an object'] };
    }

    if (typeof question.question !== 'string') {
      errors.push('Question ' + index + ': "question" field must be a string');
    }

    if (!Array.isArray(question.options)) {
      errors.push('Question ' + index + ': "options" must be an array of exactly 4 strings');
    } else if (question.options.length !== 4) {
      errors.push('Question ' + index + ': "options" must have exactly 4 items, got ' + question.options.length);
    } else {
      for (let j = 0; j < question.options.length; j++) {
        if (typeof question.options[j] !== 'string') {
          errors.push('Question ' + index + ': option ' + j + ' must be a string');
        }
      }
    }

    if (typeof question.answer !== 'number' || !Number.isInteger(question.answer) || question.answer < 0 || question.answer > 3) {
      errors.push('Question ' + index + ': "answer" must be an integer between 0 and 3');
    }

    if (errors.length > 0) {
      return { valid: false, errors: errors };
    }

    return { valid: true };
  },

  /**
   * Validates the time limit value.
   * @param {number} minutes - Time limit in minutes
   * @returns {{ valid: boolean, error?: string }}
   */
  validateTimeLimit(minutes) {
    if (typeof minutes !== 'number' || !Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
      return { valid: false, error: 'Time limit must be an integer between 1 and 180 minutes' };
    }
    return { valid: true };
  }
};


/**
 * Router Module
 * Manages view transitions by toggling visibility of DOM sections.
 * Views are identified by name: 'login', 'admin', 'test', 'results', 'review'.
 * Each maps to a DOM element with id "view-{name}".
 */
const Router = {
  currentView: null,

  /**
   * Navigate to a named view. Hides all view sections, shows the target.
   * Clears the timer interval when navigating away from the test page.
   * @param {string} viewName - One of: 'home', 'login', 'admin', 'test', 'results'
   */
  navigateTo(viewName) {
    // Stop timer when leaving the test view
    if (this.currentView === 'test' && viewName !== 'test') {
      if (typeof Timer !== 'undefined' && Timer.stop) {
        Timer.stop();
      }
    }

    var views = document.querySelectorAll('.view');
    for (var i = 0; i < views.length; i++) {
      views[i].classList.remove('active');
    }

    var target = document.getElementById('view-' + viewName);
    if (target) {
      target.classList.add('active');
    }

    this.currentView = viewName;
  },

  /**
   * Returns the currently active view name.
   * @returns {string|null} The current view name
   */
  getCurrentView() {
    return this.currentView;
  }
};


/**
 * Auth Module
 * Handles admin authentication against hardcoded credentials.
 * Session state is in-memory only (not persisted across page reloads).
 */
const Auth = {
  /** Hardcoded admin credentials (constants) */
  ADMIN_USERNAME: 'admin',
  ADMIN_PASSWORD: 'admin123',

  /** @private In-memory authentication flag */
  _authenticated: false,

  /**
   * Validates credentials against hardcoded values.
   * @param {string} username
   * @param {string} password
   * @returns {boolean} true if credentials match
   */
  login(username, password) {
    if (username === this.ADMIN_USERNAME && password === this.ADMIN_PASSWORD) {
      this._authenticated = true;
      return true;
    }
    return false;
  },

  /**
   * Ends the admin session and navigates to the login view.
   */
  logout() {
    this._authenticated = false;
    Router.navigateTo('home');
  },

  /**
   * Checks whether the admin is currently authenticated.
   * @returns {boolean}
   */
  isAuthenticated() {
    return this._authenticated;
  }
};


/**
 * Admin Module
 * Coordinates the admin panel UI: login form, JSON question submission,
 * time limit configuration, logout, and storage availability checks.
 */
const Admin = {
  /**
   * Initializes all admin panel event listeners.
   * Call this once on page load.
   */
  init() {
    // Check storage availability and show banner if unavailable
    var storageError = document.getElementById('storage-error');
    if (!Storage.isAvailable()) {
      if (storageError) {
        storageError.hidden = false;
      }
    }

    // Login form submission
    var loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var username = document.getElementById('username').value;
        var password = document.getElementById('password').value;
        var loginError = document.getElementById('login-error');

        loginError.textContent = '';

        if (Auth.login(username, password)) {
          loginForm.reset();
          Router.navigateTo('admin');
        } else {
          loginError.textContent = 'Incorrect username or password';
        }
      });
    }

    // Save questions button
    var saveQuestionsBtn = document.getElementById('save-questions-btn');
    if (saveQuestionsBtn) {
      saveQuestionsBtn.addEventListener('click', function () {
        var jsonTextarea = document.getElementById('question-json');
        var jsonError = document.getElementById('json-error');
        var jsonSuccess = document.getElementById('json-success');

        jsonError.textContent = '';
        jsonSuccess.textContent = '';

        var jsonString = jsonTextarea.value;
        var result = Validation.validateQuestionJSON(jsonString);

        if (!result.valid) {
          jsonError.textContent = result.errors.join('\n');
          return;
        }

        if (!Storage.isAvailable()) {
          jsonError.textContent = 'Storage is not available. Data cannot be saved.';
          return;
        }

        var saveResult = Storage.saveQuestions(result.questions);
        if (!saveResult.success) {
          jsonError.textContent = 'Failed to save questions: ' + saveResult.error;
          return;
        }

        jsonSuccess.textContent = 'Successfully saved ' + result.questions.length + ' question(s).';

        // Enable start buttons on home page
        var startTestBtn = document.getElementById('start-test-btn');
        if (startTestBtn) {
          startTestBtn.disabled = false;
        }
        var resetStartBtn = document.getElementById('reset-start-btn');
        if (resetStartBtn) {
          resetStartBtn.disabled = false;
        }
      });
    }

    // Save instructions button
    var saveInstructionsBtn = document.getElementById('save-instructions-btn');
    if (saveInstructionsBtn) {
      saveInstructionsBtn.addEventListener('click', function () {
        var instructionsText = document.getElementById('instructions-text');
        var instructionsError = document.getElementById('instructions-error');
        var instructionsSuccess = document.getElementById('instructions-success');

        instructionsError.textContent = '';
        instructionsSuccess.textContent = '';

        if (!Storage.isAvailable()) {
          instructionsError.textContent = 'Storage is not available. Data cannot be saved.';
          return;
        }

        var saveResult = Storage.saveInstructions(instructionsText.value);
        if (!saveResult.success) {
          instructionsError.textContent = 'Failed to save instructions: ' + saveResult.error;
          return;
        }

        instructionsSuccess.textContent = 'Instructions saved.';

        // Update home page instructions display
        var homeInstructions = document.getElementById('home-instructions');
        if (homeInstructions) {
          var text = instructionsText.value;
          homeInstructions.innerHTML = text || '<p>No instructions have been provided yet.</p>';
        }
      });
    }

    // Save time limit button
    var saveTimeBtn = document.getElementById('save-time-btn');
    if (saveTimeBtn) {
      saveTimeBtn.addEventListener('click', function () {
        var timeLimitInput = document.getElementById('time-limit');
        var timeLimitError = document.getElementById('time-limit-error');
        var timeLimitSuccess = document.getElementById('time-limit-success');

        timeLimitError.textContent = '';
        timeLimitSuccess.textContent = '';

        var minutes = parseInt(timeLimitInput.value, 10);
        var result = Validation.validateTimeLimit(minutes);

        if (!result.valid) {
          timeLimitError.textContent = result.error;
          return;
        }

        if (!Storage.isAvailable()) {
          timeLimitError.textContent = 'Storage is not available. Data cannot be saved.';
          return;
        }

        var saveResult = Storage.saveTimeLimit(minutes);
        if (!saveResult.success) {
          timeLimitError.textContent = 'Failed to save time limit: ' + saveResult.error;
          return;
        }

        timeLimitSuccess.textContent = 'Time limit saved: ' + minutes + ' minute(s).';
      });
    }

    // Logout button
    var logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        Auth.logout();
      });
    }
  }
};


/**
 * Timer Module
 * Countdown timer for test duration.
 * Uses setInterval with a 1-second tick. Calls onTick each second and
 * onExpire when the countdown reaches zero. Clamps remaining to 0 to
 * prevent negative values.
 */
const Timer = {
  intervalId: null,
  remaining: 0,

  /**
   * Starts the countdown from the given duration.
   * @param {number} durationSeconds - Total seconds to count down from
   * @param {function} onTick - Called every second with remaining seconds
   * @param {function} onExpire - Called when timer reaches zero
   */
  start(durationSeconds, onTick, onExpire) {
    this.stop();
    this.remaining = Math.max(0, durationSeconds);

    // If already at zero, expire immediately
    if (this.remaining <= 0) {
      if (typeof onTick === 'function') onTick(0);
      if (typeof onExpire === 'function') onExpire();
      return;
    }

    // Fire initial tick so the display updates right away
    if (typeof onTick === 'function') onTick(this.remaining);

    this.intervalId = setInterval(() => {
      this.remaining--;
      this.remaining = Math.max(0, this.remaining);

      if (typeof onTick === 'function') onTick(this.remaining);

      if (this.remaining <= 0) {
        this.stop();
        if (typeof onExpire === 'function') onExpire();
      }
    }, 1000);
  },

  /**
   * Stops the timer and clears the interval.
   */
  stop() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  },

  /**
   * Formats seconds into a zero-padded MM:SS string.
   * @param {number} totalSeconds - Non-negative integer of total seconds
   * @returns {string} Formatted time string, e.g. "05:09"
   */
  formatTime(totalSeconds) {
    var s = Math.max(0, Math.floor(totalSeconds));
    var minutes = Math.floor(s / 60);
    var seconds = s % 60;
    var mm = minutes < 10 ? '0' + minutes : '' + minutes;
    var ss = seconds < 10 ? '0' + seconds : '' + seconds;
    return mm + ':' + ss;
  }
};


/**
 * Test Module
 * Manages test presentation, answer collection, submission, and reset.
 * Renders questions with radio buttons, handles manual and auto-submit,
 * and shows a "no test available" message when no questions exist.
 */
const TestModule = {
  questions: [],

  /**
   * Renders the test page with questions and radio-button options.
   * If no questions are provided, shows the "no test available" message
   * and hides the submit button.
   * @param {Array<Question>} questions
   */
  renderTest(questions, savedAnswers) {
    var container = document.getElementById('question-container');
    var noTestMsg = document.getElementById('no-test-message');
    var submitBtn = document.getElementById('submit-test-btn');

    container.innerHTML = '';
    this.questions = questions || [];

    if (this.questions.length === 0) {
      noTestMsg.style.display = '';
      submitBtn.style.display = 'none';
      return;
    }

    noTestMsg.style.display = 'none';
    submitBtn.style.display = '';

    for (var i = 0; i < this.questions.length; i++) {
      var q = this.questions[i];
      var block = document.createElement('div');
      block.className = 'question-block';

      var heading = document.createElement('h3');
      heading.textContent = 'Question ' + (i + 1);
      block.appendChild(heading);

      var qText = document.createElement('p');
      qText.textContent = q.question;
      block.appendChild(qText);

      for (var j = 0; j < q.options.length; j++) {
        var label = document.createElement('label');
        label.className = 'option-label';

        var radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'q' + i;
        radio.value = j;

        // Restore saved answer
        if (savedAnswers && savedAnswers[i] === j) {
          radio.checked = true;
        }

        label.appendChild(radio);
        label.appendChild(document.createTextNode(' ' + q.options[j]));
        block.appendChild(label);
      }

      container.appendChild(block);
    }

    // Persist answers on every radio change
    container.addEventListener('change', function () {
      Storage.saveSessionAnswers(TestModule.getAnswers());
    });
  },

  /**
   * Collects all selected answers from the rendered questions.
   * @returns {Array<number|null>} Array of selected option indices (null if unanswered)
   */
  getAnswers() {
    var answers = [];
    for (var i = 0; i < this.questions.length; i++) {
      var selected = document.querySelector('input[name="q' + i + '"]:checked');
      answers.push(selected ? parseInt(selected.value, 10) : null);
    }
    return answers;
  },

  /**
   * Handles test submission (manual or auto on timer expiry).
   * Stops the timer, collects answers, calculates score, stores it,
   * and navigates to the results view.
   */
  submitTest() {
    Timer.stop();
    var answers = this.getAnswers();
    var questions = Storage.getQuestions() || this.questions;
    var score = Results.calculateScore(questions, answers);
    Results.lastQuestions = questions;
    Results.lastAnswers = answers;
    Results.renderResults(score);
    Router.navigateTo('results');
  },

  /**
   * Clears all radio button selections in the question container.
   */
  resetAnswers() {
    var container = document.getElementById('question-container');
    var radios = container.querySelectorAll('input[type="radio"]');
    for (var i = 0; i < radios.length; i++) {
      radios[i].checked = false;
    }
    Storage.clearSession();
  },

  /**
   * Loads questions from Storage, renders the test, and starts the countdown timer.
   * The timer display is updated every second and a warning class is applied
   * when less than 60 seconds remain. Auto-submits when the timer expires.
   */
  startTest(resumeSeconds, savedAnswers) {
    var questions = Storage.getQuestions() || [];
    this.renderTest(questions, savedAnswers || null);

    var timerDisplay = document.getElementById('timer-display');

    if (questions.length === 0) {
      timerDisplay.textContent = '00:00';
      timerDisplay.classList.remove('warning');
      return;
    }

    var durationSeconds;
    if (typeof resumeSeconds === 'number' && resumeSeconds > 0) {
      durationSeconds = resumeSeconds;
    } else {
      durationSeconds = Storage.getTimeLimit() * 60;
    }

    Timer.start(
      durationSeconds,
      function (remaining) {
        timerDisplay.textContent = Timer.formatTime(remaining);
        Storage.saveSessionRemaining(remaining);
        if (remaining < 60 && remaining > 0) {
          timerDisplay.classList.add('warning');
        } else {
          timerDisplay.classList.remove('warning');
        }
      },
      function () {
        TestModule.submitTest();
      }
    );
  }
};


/**
 * Results Module
 * Handles scoring, results display, and answer review with color-coded feedback.
 * Stores last questions and answers for review access.
 */
const Results = {
  lastQuestions: [],
  lastAnswers: [],

  /**
   * Initializes Results and Review event listeners.
   * Wires the review, retry, and back-to-results buttons.
   * Call once on page load.
   */
  init() {
  },

  /**
   * Calculates the score by comparing selected answers against correct answer indices.
   * @param {Array<Question>} questions
   * @param {Array<number|null>} answers - Selected answer indices (null if unanswered)
   * @returns {{ correct: number, total: number, percentage: number }}
   */
  calculateScore(questions, answers) {
    var total = questions.length;
    if (total === 0) {
      return { correct: 0, total: 0, percentage: 0 };
    }
    var correct = 0;
    for (var i = 0; i < total; i++) {
      if (answers[i] === questions[i].answer) {
        correct++;
      }
    }
    var percentage = Math.round((correct / total) * 100);
    return { correct: correct, total: total, percentage: percentage };
  },

  /**
   * Renders the results page with score as fraction and percentage.
   * Stores questions and answers for later review access.
   * @param {{ correct: number, total: number, percentage: number }} score
   */
  renderResults(score) {
    var scoreDisplay = document.getElementById('score-display');
    scoreDisplay.innerHTML = '<strong>' + score.correct + '/' + score.total + '</strong> (' + score.percentage + '%)';
    // Render review inline below the score
    this.renderReview(this.lastQuestions, this.lastAnswers);
  },

  /**
   * Renders the answer review with color-coded feedback.
   * Green for correct, red for incorrect, amber for unanswered.
   * Preserves original question order.
   * @param {Array<Question>} questions
   * @param {Array<number|null>} answers
   */
  renderReview(questions, answers) {
    var container = document.getElementById('review-container');
    container.innerHTML = '';

    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      var selected = answers[i];
      var isUnanswered = selected === null || selected === undefined;

      var block = document.createElement('div');
      block.className = 'review-question';

      var heading = document.createElement('h3');
      heading.textContent = 'Question ' + (i + 1);
      block.appendChild(heading);

      var qText = document.createElement('p');
      qText.textContent = q.question;
      block.appendChild(qText);

      for (var j = 0; j < q.options.length; j++) {
        var optDiv = document.createElement('div');
        optDiv.className = 'review-option';

        var isCorrectOption = j === q.answer;
        var isSelectedOption = j === selected;

        if (isCorrectOption) {
          optDiv.classList.add('correct');
        } else if (isSelectedOption) {
          optDiv.classList.add('incorrect');
        }

        var label = q.options[j];
        if (isCorrectOption && isSelectedOption) {
          label += ' ✓ Your answer (Correct)';
        } else if (isCorrectOption && !isSelectedOption) {
          label += ' ✓ Correct answer';
        } else if (isSelectedOption) {
          label += ' ✗ Your answer';
        }

        optDiv.textContent = label;
        block.appendChild(optDiv);
      }

      // Add unanswered indicator
      if (isUnanswered) {
        var unansweredDiv = document.createElement('div');
        unansweredDiv.className = 'unanswered';
        unansweredDiv.textContent = 'You did not answer this question';
        block.appendChild(unansweredDiv);
      }

      container.appendChild(block);
    }
  }
};


// ── App Initialization ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  Admin.init();
  Results.init();

  // Wire submit-test button
  var submitTestBtn = document.getElementById('submit-test-btn');
  if (submitTestBtn) {
    submitTestBtn.addEventListener('click', function () {
      TestModule.submitTest();
    });
  }

  // Wire start-test button on home page (resumes with saved answers)
  var startTestBtn = document.getElementById('start-test-btn');
  if (startTestBtn) {
    startTestBtn.addEventListener('click', function () {
      var sessionAnswers = Storage.getSessionAnswers();
      var sessionRemaining = Storage.getSessionRemaining();
      TestModule.startTest(sessionRemaining, sessionAnswers);
      Router.navigateTo('test');
    });
  }

  // Wire reset-and-start button on home page (clears session, starts fresh)
  var resetStartBtn = document.getElementById('reset-start-btn');
  if (resetStartBtn) {
    resetStartBtn.addEventListener('click', function () {
      Storage.clearSession();
      TestModule.startTest();
      Router.navigateTo('test');
    });
  }

  // Wire admin login link on home page
  var goToLoginLink = document.getElementById('go-to-login-link');
  if (goToLoginLink) {
    goToLoginLink.addEventListener('click', function (e) {
      e.preventDefault();
      Router.navigateTo('login');
    });
  }

  // Wire back-to-home link on login page
  var backToHomeLink = document.getElementById('back-to-home-link');
  if (backToHomeLink) {
    backToHomeLink.addEventListener('click', function (e) {
      e.preventDefault();
      Router.navigateTo('home');
    });
  }

  // Wire back-to-home link on results page
  var resultsHomeLink = document.getElementById('results-home-link');
  if (resultsHomeLink) {
    resultsHomeLink.addEventListener('click', function (e) {
      e.preventDefault();
      Router.navigateTo('home');
    });
  }

  // Load home page state: instructions + start button availability
  var instructions = Storage.getInstructions();
  var homeInstructions = document.getElementById('home-instructions');
  if (instructions) {
    homeInstructions.innerHTML = instructions;
  }

  var questions = Storage.getQuestions();
  var resetStartBtn2 = document.getElementById('reset-start-btn');
  if (startTestBtn) {
    if (questions && questions.length > 0) {
      startTestBtn.disabled = false;
      if (resetStartBtn2) resetStartBtn2.disabled = false;
    } else {
      startTestBtn.disabled = true;
      if (resetStartBtn2) resetStartBtn2.disabled = true;
    }
  }

  // Load saved instructions into admin textarea
  var instructionsText = document.getElementById('instructions-text');
  if (instructionsText && instructions) {
    instructionsText.value = instructions;
  }

  // Load saved questions into admin textarea
  var questionJson = document.getElementById('question-json');
  if (questionJson && questions && questions.length > 0) {
    questionJson.value = JSON.stringify(questions, null, 2);
  }

  // Load saved time limit into admin input
  var timeLimitInput = document.getElementById('time-limit');
  if (timeLimitInput) {
    timeLimitInput.value = Storage.getTimeLimit();
  }

  // Set default view to home
  Router.navigateTo('home');

  // Restore active test session if one exists (e.g. after page refresh)
  var sessionRemaining = Storage.getSessionRemaining();
  var sessionAnswers = Storage.getSessionAnswers();
  if (sessionRemaining !== null && sessionRemaining > 0) {
    TestModule.startTest(sessionRemaining, sessionAnswers);
    Router.navigateTo('test');
  }
});
