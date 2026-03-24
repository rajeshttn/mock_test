# Implementation Plan: MCQ Mock Test

## Overview

Build a frontend-only MCQ mock test website using vanilla HTML, CSS, and JavaScript. Implementation proceeds module-by-module, starting with foundational utilities (Storage, Validation, Router, Auth), then building the UI layers (Admin, Test, Timer, Results), and finally wiring everything together. All property-based tests use fast-check loaded via CDN in a browser test harness.

## Tasks

- [x] 1. Set up project structure and foundational HTML/CSS
  - [x] 1.1 Create `index.html` with all view sections (login, admin, test, results, review) as hidden `<div>` elements
    - Include a `<div id="app">` container with child sections for each view
    - Add semantic structure: login form, admin panel textarea + time limit input, test question container, results display, review display
    - Link `style.css` and `app.js`
    - Load `fast-check` via CDN in a separate `tests.html` harness file
    - _Requirements: 1.1, 2.1, 4.1, 5.1, 5.6, 6.3, 7.3, 8.1, 9.1_

  - [x] 1.2 Create `style.css` with base styles and view visibility rules
    - All view sections hidden by default, shown via `.active` class
    - Timer fixed position styling
    - Timer warning style (red/bold) for under 60 seconds
    - Color coding: green for correct answers, red for incorrect, distinct style for unanswered
    - _Requirements: 6.3, 6.5, 8.3, 8.4_

- [x] 2. Implement Storage Module
  - [x] 2.1 Implement `Storage` object in `app.js` with `saveQuestions`, `getQuestions`, `saveTimeLimit`, `getTimeLimit`, and `isAvailable`
    - Use keys `mcq_test_questions` and `mcq_test_time_limit`
    - `getTimeLimit` returns 30 as default when no value is stored
    - Wrap all localStorage calls in try/catch for `QuotaExceededError` and `SecurityError`
    - `isAvailable` performs a write/read/delete test
    - _Requirements: 2.3, 4.4, 4.5, 10.1, 10.2, 10.3, 10.4, 10.5_

  - [ ]* 2.2 Write property test: Question storage round-trip
    - **Property 5: Question storage round-trip**
    - **Validates: Requirements 2.3, 10.1**

  - [ ]* 2.3 Write property test: Time limit storage round-trip
    - **Property 7: Time limit storage round-trip**
    - **Validates: Requirements 4.4, 10.2**

  - [ ]* 2.4 Write property test: Storage overwrite semantics
    - **Property 14: Storage overwrite semantics**
    - **Validates: Requirements 10.3, 10.4**

- [x] 3. Implement Validation Module
  - [x] 3.1 Implement `Validation` object with `validateQuestionJSON`, `validateQuestion`, and `validateTimeLimit`
    - `validateQuestionJSON`: parse JSON string, check it's an array, validate each question object
    - `validateQuestion`: check `question` is a string, `options` is array of exactly 4 strings, `answer` is integer in [0,3]
    - Return structured errors with question index for each violation
    - `validateTimeLimit`: return valid only for integers in [1, 180]
    - _Requirements: 2.2, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 4.2, 4.3_

  - [ ]* 3.2 Write property test: Valid/invalid JSON validation
    - **Property 2: Valid Question_JSON accepted, invalid rejected with errors**
    - **Validates: Requirements 2.2, 2.5, 3.2, 3.3, 3.4, 3.5**

  - [ ]* 3.3 Write property test: Invalid JSON syntax produces parse error
    - **Property 3: Invalid JSON syntax produces parse error**
    - **Validates: Requirements 2.4**

  - [ ]* 3.4 Write property test: Question_JSON round-trip through serialization
    - **Property 4: Question_JSON round-trip through serialization**
    - **Validates: Requirements 3.6**

  - [ ]* 3.5 Write property test: Time limit validation
    - **Property 6: Time limit validation**
    - **Validates: Requirements 4.2, 4.3**

- [x] 4. Implement Router and Auth Modules
  - [x] 4.1 Implement `Router` object with `navigateTo` and `getCurrentView`
    - Toggle `.active` class on view sections
    - Track current view in memory
    - Clear timer interval when navigating away from test page
    - _Requirements: 1.6, 7.3, 9.4_

  - [x] 4.2 Implement `Auth` object with `login`, `logout`, and `isAuthenticated`
    - Hardcoded credentials as constants: `admin` / `admin123`
    - In-memory authentication flag (not persisted)
    - `logout` clears flag and navigates to login view
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.6_

  - [ ]* 4.3 Write property test: Invalid credentials are always rejected
    - **Property 1: Invalid credentials are always rejected**
    - **Validates: Requirements 1.3**

- [x] 5. Checkpoint
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement Admin Module
  - [x] 6.1 Implement Admin panel UI logic: login form handling, JSON textarea submission, time limit input, logout button
    - On login form submit: call `Auth.login`, show error on failure, navigate to admin panel on success
    - On JSON submit: call `Validation.validateQuestionJSON`, display errors or save via `Storage.saveQuestions` and show confirmation with question count
    - On time limit save: call `Validation.validateTimeLimit`, display error or save via `Storage.saveTimeLimit`
    - Show logout button when authenticated, call `Auth.logout` on click
    - Display storage unavailability error if `Storage.isAvailable()` is false
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 1.6, 2.1, 2.3, 2.4, 2.5, 2.6, 4.1, 4.2, 4.3, 4.4, 10.5_

- [x] 7. Implement Timer Module
  - [x] 7.1 Implement `Timer` object with `start`, `stop`, and `formatTime`
    - `start` takes duration in seconds, `onTick` callback, and `onExpire` callback
    - Use `setInterval` with 1-second interval, decrement remaining seconds, call `onTick` each second
    - Call `onExpire` and clear interval when reaching zero
    - Clamp to 0 to prevent negative values
    - `formatTime` returns zero-padded `MM:SS` string
    - _Requirements: 6.1, 6.2, 6.4_

  - [ ]* 7.2 Write property test: Timer format produces valid MM:SS strings
    - **Property 9: Timer format produces valid MM:SS strings**
    - **Validates: Requirements 6.2**

  - [ ]* 7.3 Write property test: Timer warning style threshold
    - **Property 10: Timer warning style threshold**
    - **Validates: Requirements 6.5**

- [x] 8. Implement Test Module
  - [x] 8.1 Implement `TestModule` with `renderTest`, `getAnswers`, `submitTest`, and `resetAnswers`
    - `renderTest`: generate question HTML with sequential numbering (starting from 1), radio buttons for 4 options per question, and a submit button
    - `getAnswers`: collect selected radio values, return array of indices or null for unanswered
    - `submitTest`: stop timer, collect answers, calculate score via `Results.calculateScore`, navigate to results
    - `resetAnswers`: clear all radio selections
    - Show "No test available" message when no questions in localStorage
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 6.4, 7.1, 7.2_

  - [x] 8.2 Wire Timer into Test page
    - On test page load: read time limit from Storage, start Timer with `onTick` updating display and applying warning class under 60s, `onExpire` calling `submitTest`
    - Display timer in fixed position
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 9. Implement Results Module
  - [x] 9.1 Implement `Results` object with `calculateScore`, `renderResults`, and `renderReview`
    - `calculateScore`: compare answers array against questions' correct indices, count matches, compute percentage with `Math.round`
    - `renderResults`: display score as fraction (e.g., 7/10) and percentage, show review and retry buttons
    - `renderReview`: display each question with selected answer and correct answer, apply green for correct, red for incorrect, distinct style for unanswered, preserve original question order
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 8.1, 8.2, 8.3, 8.4, 8.5_

  - [ ]* 9.2 Write property test: Score calculation correctness
    - **Property 8: Score calculation correctness**
    - **Validates: Requirements 7.1, 7.2, 7.4, 7.5**

  - [ ]* 9.3 Write property test: Review color coding correctness
    - **Property 11: Review color coding correctness**
    - **Validates: Requirements 8.2, 8.3**

  - [ ]* 9.4 Write property test: Review preserves question order
    - **Property 12: Review preserves question order**
    - **Validates: Requirements 8.5**

- [x] 10. Implement Retry Flow
  - [x] 10.1 Wire retry button on Results page to clear answers, reset timer, and navigate to Test page
    - Call `TestModule.resetAnswers()` to clear all selections
    - Reset timer to configured time limit
    - Navigate to test view via Router
    - _Requirements: 9.1, 9.2, 9.3, 9.4_

  - [ ]* 10.2 Write property test: Retry clears all answers
    - **Property 13: Retry clears all answers**
    - **Validates: Requirements 9.2**

- [x] 11. Integration and wiring
  - [x] 11.1 Wire all modules together in `app.js` initialization
    - On page load: check `Storage.isAvailable()`, show error banner if not
    - Set up event listeners for login form, admin panel buttons, test submit, review button, retry button
    - Set default view to login
    - Ensure navigation between all views works correctly
    - _Requirements: 1.1, 5.1, 5.2, 7.3, 9.4, 10.5_

- [x] 12. Final checkpoint
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property tests use fast-check loaded via CDN in `tests.html`
- All modules live in `app.js` as plain objects (no build tools, no modules)
- Checkpoints ensure incremental validation
