# Design Document: MCQ Mock Test

## Overview

A single-page web application for administering multiple-choice question (MCQ) mock tests, built entirely with vanilla HTML, CSS, and JavaScript. No frameworks, build tools, or backend services are used. The app runs in the browser and persists all data via `localStorage`.

The application has two user roles:
- **Admin**: Authenticates with hardcoded credentials, pastes question JSON, and configures the test time limit.
- **Test-Taker**: Attempts a timed quiz, views scores, reviews answers, and retries.

Navigation between views (Login, Admin Panel, Test Page, Results Page, Review Page) is handled by showing/hiding DOM sections — no routing library or page reloads.

## Architecture

The app follows a simple modular architecture within a single HTML file (with optional separate CSS/JS files):

```mermaid
graph TD
    A[index.html] --> B[style.css]
    A --> C[app.js]
    C --> D[Auth Module]
    C --> E[Admin Module]
    C --> F[Test Module]
    C --> G[Results Module]
    C --> H[Timer Module]
    C --> I[Storage Module]
    C --> J[Validation Module]
    C --> K[Router Module]
```

### Module Responsibilities

- **Router Module**: Manages view transitions by toggling visibility of DOM sections. Maintains current view state.
- **Auth Module**: Handles admin login/logout. Compares input against hardcoded credentials. Manages session state (in-memory flag, not persisted).
- **Admin Module**: Renders the admin panel UI. Coordinates JSON input, validation, time limit configuration, and saving to storage.
- **Validation Module**: Parses and validates Question_JSON. Returns structured error messages for invalid input.
- **Test Module**: Renders questions with radio buttons, handles answer selection, manages test submission (manual and auto-submit on timer expiry).
- **Timer Module**: Implements countdown logic. Updates display every second. Triggers auto-submit callback at zero. Applies warning style under 60 seconds.
- **Results Module**: Calculates and displays score (fraction + percentage). Renders answer review with color-coded feedback. Handles retry flow.
- **Storage Module**: Wraps `localStorage` access. Provides get/set/remove for questions and time limit under consistent keys. Detects storage unavailability.

### Data Flow

```mermaid
sequenceDiagram
    participant Admin
    participant App
    participant LocalStorage

    Admin->>App: Paste JSON + set time limit
    App->>App: Validate JSON
    App->>LocalStorage: Store questions + time limit
    
    participant TestTaker
    TestTaker->>App: Open test page
    App->>LocalStorage: Load questions + time limit
    App->>TestTaker: Render questions + start timer
    TestTaker->>App: Submit / Timer expires
    App->>App: Calculate score
    App->>TestTaker: Show results
    TestTaker->>App: Review answers
    App->>TestTaker: Show color-coded review
    TestTaker->>App: Retry
    App->>TestTaker: Fresh test session
```

## Components and Interfaces

### Router Module

```javascript
/**
 * Manages view transitions by showing/hiding DOM sections.
 */
const Router = {
  /**
   * Navigate to a named view. Hides all sections, shows the target.
   * @param {string} viewName - One of: 'login', 'admin', 'test', 'results', 'review'
   */
  navigateTo(viewName) {},

  /** @returns {string} The currently active view name */
  getCurrentView() {}
};
```

### Auth Module

```javascript
/**
 * Handles admin authentication against hardcoded credentials.
 */
const Auth = {
  /** Hardcoded credentials (constants) */
  ADMIN_USERNAME: 'admin',
  ADMIN_PASSWORD: 'admin123',

  /**
   * Validates credentials.
   * @param {string} username
   * @param {string} password
   * @returns {boolean} true if credentials match
   */
  login(username, password) {},

  /** Ends the admin session */
  logout() {},

  /** @returns {boolean} Whether admin is currently authenticated */
  isAuthenticated() {}
};
```

### Validation Module

```javascript
/**
 * Parses and validates Question_JSON input.
 */
const Validation = {
  /**
   * Parses a JSON string and validates the question structure.
   * @param {string} jsonString - Raw JSON input from admin
   * @returns {{ valid: boolean, questions?: Array<Question>, error?: string }}
   */
  validateQuestionJSON(jsonString) {},

  /**
   * Validates a single question object.
   * @param {Object} question - A question object
   * @param {number} index - The question's index in the array
   * @returns {{ valid: boolean, error?: string }}
   */
  validateQuestion(question, index) {},

  /**
   * Validates the time limit value.
   * @param {number} minutes - Time limit in minutes
   * @returns {{ valid: boolean, error?: string }}
   */
  validateTimeLimit(minutes) {}
};
```

### Storage Module

```javascript
/**
 * Wraps localStorage access with consistent key names and error handling.
 */
const Storage = {
  KEYS: {
    QUESTIONS: 'mcq_test_questions',
    TIME_LIMIT: 'mcq_test_time_limit'
  },

  /**
   * Saves questions array to localStorage.
   * @param {Array<Question>} questions
   * @returns {{ success: boolean, error?: string }}
   */
  saveQuestions(questions) {},

  /**
   * Retrieves questions from localStorage.
   * @returns {Array<Question>|null}
   */
  getQuestions() {},

  /**
   * Saves time limit to localStorage.
   * @param {number} minutes
   * @returns {{ success: boolean, error?: string }}
   */
  saveTimeLimit(minutes) {},

  /**
   * Retrieves time limit from localStorage.
   * @returns {number} Time limit in minutes, defaults to 30
   */
  getTimeLimit() {},

  /**
   * Checks if localStorage is available.
   * @returns {boolean}
   */
  isAvailable() {}
};
```

### Timer Module

```javascript
/**
 * Countdown timer for test duration.
 */
const Timer = {
  /**
   * Starts the countdown from the given duration.
   * @param {number} durationSeconds - Total seconds
   * @param {function} onTick - Called every second with remaining seconds
   * @param {function} onExpire - Called when timer reaches zero
   */
  start(durationSeconds, onTick, onExpire) {},

  /** Stops the timer */
  stop() {},

  /**
   * Formats seconds into MM:SS string.
   * @param {number} totalSeconds
   * @returns {string} Formatted time string
   */
  formatTime(totalSeconds) {}
};
```

### Test Module

```javascript
/**
 * Manages test presentation and answer collection.
 */
const TestModule = {
  /**
   * Initializes and renders the test page with questions.
   * @param {Array<Question>} questions
   */
  renderTest(questions) {},

  /**
   * Collects all selected answers.
   * @returns {Array<number|null>} Array of selected option indices (null if unanswered)
   */
  getAnswers() {},

  /**
   * Handles test submission (manual or auto).
   */
  submitTest() {},

  /** Resets all selections for retry */
  resetAnswers() {}
};
```

### Results Module

```javascript
/**
 * Handles scoring, results display, and answer review.
 */
const Results = {
  /**
   * Calculates the score.
   * @param {Array<Question>} questions
   * @param {Array<number|null>} answers - Selected answer indices
   * @returns {{ correct: number, total: number, percentage: number }}
   */
  calculateScore(questions, answers) {},

  /**
   * Renders the results page with score.
   * @param {{ correct: number, total: number, percentage: number }} score
   */
  renderResults(score) {},

  /**
   * Renders the answer review with color-coded feedback.
   * @param {Array<Question>} questions
   * @param {Array<number|null>} answers
   */
  renderReview(questions, answers) {}
};
```

## Data Models

### Question Object

```javascript
/**
 * @typedef {Object} Question
 * @property {string} question - The question text
 * @property {string[]} options - Exactly 4 answer option strings
 * @property {number} answer - Zero-based index (0-3) of the correct option
 */

// Example:
{
  "question": "What is the capital of France?",
  "options": ["Berlin", "Madrid", "Paris", "Rome"],
  "answer": 2
}
```

### Question_JSON Format (Input)

```json
[
  {
    "question": "What is 2 + 2?",
    "options": ["3", "4", "5", "6"],
    "answer": 1
  },
  {
    "question": "Which planet is closest to the Sun?",
    "options": ["Venus", "Mercury", "Earth", "Mars"],
    "answer": 1
  }
]
```

### LocalStorage Schema

| Key | Type | Description |
|-----|------|-------------|
| `mcq_test_questions` | JSON string (Array&lt;Question&gt;) | Stored question data |
| `mcq_test_time_limit` | JSON string (number) | Time limit in minutes |

### Score Object

```javascript
/**
 * @typedef {Object} Score
 * @property {number} correct - Number of correct answers
 * @property {number} total - Total number of questions
 * @property {number} percentage - Score as a percentage (0-100)
 */
```

### View State

The application tracks the following in-memory state (not persisted):

| State | Type | Description |
|-------|------|-------------|
| `isAdminAuthenticated` | boolean | Whether admin is logged in |
| `currentView` | string | Active view name |
| `selectedAnswers` | Array&lt;number\|null&gt; | Test-taker's current selections |
| `timerInterval` | number | setInterval ID for the countdown |
| `remainingSeconds` | number | Seconds left on the timer |


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Invalid credentials are always rejected

*For any* username/password pair that does not exactly match the hardcoded admin credentials, the `Auth.login` function should return `false`.

**Validates: Requirements 1.3**

### Property 2: Valid Question_JSON is accepted and structurally invalid JSON is rejected with specific errors

*For any* JSON string, if it parses to an array of objects where every object has a `question` string, an `options` array of exactly 4 strings, and an `answer` integer in [0, 3], then `validateQuestionJSON` should return `{ valid: true }`. *For any* question object at index `i` that violates any of these constraints (missing `question`, wrong option count, out-of-range `answer`), `validateQuestionJSON` should return `{ valid: false }` with an error message referencing index `i`.

**Validates: Requirements 2.2, 2.5, 3.2, 3.3, 3.4, 3.5**

### Property 3: Invalid JSON syntax produces a parse error

*For any* string that is not valid JSON, `validateQuestionJSON` should return `{ valid: false }` with a descriptive parse error message.

**Validates: Requirements 2.4**

### Property 4: Question_JSON round-trip through serialization

*For any* valid Question_JSON array, `JSON.parse(JSON.stringify(questions))` should produce an object deeply equal to the original.

**Validates: Requirements 3.6**

### Property 5: Question storage round-trip

*For any* valid questions array, calling `Storage.saveQuestions(questions)` then `Storage.getQuestions()` should return an array deeply equal to the original.

**Validates: Requirements 2.3, 10.1**

### Property 6: Time limit validation

*For any* numeric value `n`, `validateTimeLimit(n)` should return `{ valid: true }` if and only if `n` is an integer and `1 <= n <= 180`. For all other values, it should return `{ valid: false }`.

**Validates: Requirements 4.2, 4.3**

### Property 7: Time limit storage round-trip

*For any* valid time limit (integer in [1, 180]), calling `Storage.saveTimeLimit(n)` then `Storage.getTimeLimit()` should return `n`.

**Validates: Requirements 4.4, 10.2**

### Property 8: Score calculation correctness

*For any* array of questions and *any* array of selected answers (where each element is either a valid index 0-3 or `null` for unanswered), `calculateScore` should return a `correct` count equal to the number of indices where `answers[i] === questions[i].answer`, a `total` equal to `questions.length`, and a `percentage` equal to `Math.round((correct / total) * 100)`.

**Validates: Requirements 7.1, 7.2, 7.4, 7.5**

### Property 9: Timer format produces valid MM:SS strings

*For any* non-negative integer `totalSeconds`, `Timer.formatTime(totalSeconds)` should return a string matching the pattern `MM:SS` where `MM` is the minutes (zero-padded to 2 digits) and `SS` is the remaining seconds (zero-padded to 2 digits), and `MM * 60 + SS === totalSeconds`.

**Validates: Requirements 6.2**

### Property 10: Timer warning style threshold

*For any* remaining seconds value, the warning style should be applied if and only if the value is less than 60 and greater than 0.

**Validates: Requirements 6.5**

### Property 11: Review color coding correctness

*For any* question and selected answer pair, the review rendering should apply the "correct" style (green) when `selectedAnswer === question.answer`, and the "incorrect" style (red) when `selectedAnswer !== question.answer` and `selectedAnswer !== null`.

**Validates: Requirements 8.2, 8.3**

### Property 12: Review preserves question order

*For any* array of questions, the review display should present questions in the same sequential order (by index) as they appeared during the test.

**Validates: Requirements 8.5**

### Property 13: Retry clears all answers

*For any* set of previously selected answers, after invoking the retry action, `getAnswers()` should return an array where every element is `null`.

**Validates: Requirements 9.2**

### Property 14: Storage overwrite semantics

*For any* two valid question arrays `A` and `B`, saving `A` then saving `B` then reading should return `B` (not `A`, not a merge). The same applies for any two valid time limit values.

**Validates: Requirements 10.3, 10.4**

## Error Handling

### JSON Parsing Errors

- Catch `SyntaxError` from `JSON.parse` and display the error message to the admin.
- Wrap all JSON operations in try/catch blocks.

### Validation Errors

- Return structured error objects with the question index and field name for each violation.
- Display all validation errors at once (not just the first one) so the admin can fix them in a single pass.

### LocalStorage Errors

- Wrap all `localStorage` calls in try/catch to handle `QuotaExceededError` and `SecurityError`.
- `Storage.isAvailable()` performs a write/read/delete test on app initialization.
- If storage is unavailable, display a persistent error banner and disable save operations.

### Timer Edge Cases

- If the configured time limit is missing from localStorage, fall back to 30 minutes.
- Guard against negative timer values — clamp to 0.
- Clear the interval on navigation away from the test page to prevent memory leaks.

### Test State Errors

- If questions are missing from localStorage when the test page loads, show "No test available" and hide the submit button.
- If the test is submitted with zero questions (shouldn't happen but defensive), show 0/0 with 0%.

## Testing Strategy

### Unit Tests

Unit tests cover specific examples, edge cases, and integration points:

- Admin login with correct credentials succeeds
- Admin login with wrong password fails
- Logout clears authentication state
- Saving valid questions and reading them back
- Default time limit is 30 when none is configured
- Timer auto-submit fires when reaching zero
- Empty localStorage shows "no test available" message
- LocalStorage unavailability shows error message
- Review button and retry button are present on results page

### Property-Based Tests

Property-based tests use [fast-check](https://github.com/dubzzz/fast-check) to verify universal properties across randomly generated inputs. Each property test runs a minimum of 100 iterations.

| Test | Property | Tag |
|------|----------|-----|
| Invalid credentials rejected | Property 1 | Feature: mcq-mock-test, Property 1: Invalid credentials are always rejected |
| Valid/invalid JSON validation | Property 2 | Feature: mcq-mock-test, Property 2: Valid Question_JSON accepted, invalid rejected with errors |
| Invalid JSON syntax error | Property 3 | Feature: mcq-mock-test, Property 3: Invalid JSON syntax produces parse error |
| JSON round-trip | Property 4 | Feature: mcq-mock-test, Property 4: Question_JSON round-trip through serialization |
| Question storage round-trip | Property 5 | Feature: mcq-mock-test, Property 5: Question storage round-trip |
| Time limit validation | Property 6 | Feature: mcq-mock-test, Property 6: Time limit validation |
| Time limit storage round-trip | Property 7 | Feature: mcq-mock-test, Property 7: Time limit storage round-trip |
| Score calculation | Property 8 | Feature: mcq-mock-test, Property 8: Score calculation correctness |
| Timer format | Property 9 | Feature: mcq-mock-test, Property 9: Timer format produces valid MM:SS strings |
| Timer warning threshold | Property 10 | Feature: mcq-mock-test, Property 10: Timer warning style threshold |
| Review color coding | Property 11 | Feature: mcq-mock-test, Property 11: Review color coding correctness |
| Review order preservation | Property 12 | Feature: mcq-mock-test, Property 12: Review preserves question order |
| Retry clears answers | Property 13 | Feature: mcq-mock-test, Property 13: Retry clears all answers |
| Storage overwrite | Property 14 | Feature: mcq-mock-test, Property 14: Storage overwrite semantics |

### Test Configuration

- Library: **fast-check** (JavaScript property-based testing library)
- Minimum iterations: **100** per property test
- Test runner: Tests can be run in the browser or via a simple HTML test harness
- Each property test must include a comment referencing its design document property number and tag
