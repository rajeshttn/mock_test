# Requirements Document

## Introduction

A frontend-only MCQ (Multiple Choice Question) mock test website that allows an admin to configure tests by pasting question data in JSON format, and allows test-takers to attempt timed quizzes, view scores, review answers, and retry tests. All data is stored in the browser using localStorage. No backend, database, or external API is involved.

## Glossary

- **App**: The MCQ mock test single-page web application running entirely in the browser
- **Admin_Panel**: The authenticated section of the App where the admin configures tests
- **Test_Page**: The section of the App where a test-taker attempts a quiz
- **Results_Page**: The section of the App where a test-taker views their score and can review answers
- **Admin**: The user who logs in to configure questions and test settings
- **Test_Taker**: The user who attempts the mock test
- **Question_JSON**: A JSON structure containing an array of questions, each with a question text, four answer options, and the correct answer index
- **Timer**: A countdown clock that tracks remaining time for the test
- **Score**: The number of correctly answered questions out of the total
- **LocalStorage**: The browser's built-in key-value storage mechanism used for all data persistence

## Requirements

### Requirement 1: Admin Authentication

**User Story:** As an Admin, I want to log in with credentials, so that only authorized users can configure tests.

#### Acceptance Criteria

1. WHEN the Admin navigates to the Admin_Panel, THE App SHALL display a login form with username and password fields
2. WHEN the Admin submits valid credentials matching the hardcoded credentials, THE App SHALL grant access to the Admin_Panel
3. WHEN the Admin submits invalid credentials, THE App SHALL display an error message indicating incorrect username or password
4. THE App SHALL store the hardcoded admin credentials as constants within the application source code
5. WHEN the Admin is authenticated, THE App SHALL display a logout option in the Admin_Panel
6. WHEN the Admin clicks logout, THE App SHALL end the admin session and redirect to the login form

### Requirement 2: Question Configuration via JSON

**User Story:** As an Admin, I want to paste a JSON payload containing questions and answers, so that I can quickly set up a mock test.

#### Acceptance Criteria

1. WHEN the Admin is authenticated, THE Admin_Panel SHALL display a text area for pasting Question_JSON
2. THE App SHALL accept Question_JSON in the following structure: an array of objects, each containing a question string, an array of exactly four option strings, and a zero-based correct answer index
3. WHEN the Admin submits valid Question_JSON, THE App SHALL store the parsed questions in LocalStorage
4. WHEN the Admin submits invalid JSON syntax, THE App SHALL display a descriptive parse error message
5. WHEN the Admin submits Question_JSON with missing or malformed fields, THE App SHALL display a validation error specifying which fields are invalid
6. WHEN questions are successfully saved, THE Admin_Panel SHALL display a confirmation message with the total number of questions stored

### Requirement 3: JSON Parsing and Validation

**User Story:** As an Admin, I want the system to validate my JSON input, so that only well-formed question data is stored.

#### Acceptance Criteria

1. THE App SHALL parse the Question_JSON string into a JavaScript object using JSON.parse
2. WHEN the parsed object is not an array, THE App SHALL display an error stating the input must be an array of questions
3. WHEN any question object is missing the question text field, THE App SHALL display an error identifying the question index with the missing field
4. WHEN any question object does not contain exactly four options, THE App SHALL display an error identifying the question index with the incorrect option count
5. WHEN any question object has a correct answer index outside the range 0 to 3, THE App SHALL display an error identifying the question index with the invalid answer index
6. FOR ALL valid Question_JSON inputs, parsing then serializing back to JSON then parsing again SHALL produce an equivalent object (round-trip property)

### Requirement 4: Test Time Limit Configuration

**User Story:** As an Admin, I want to specify a time limit for the test, so that test-takers complete the quiz within a defined duration.

#### Acceptance Criteria

1. WHEN the Admin is authenticated, THE Admin_Panel SHALL display a numeric input field for setting the test time limit in minutes
2. THE App SHALL accept time limit values between 1 minute and 180 minutes inclusive
3. WHEN the Admin submits a time limit outside the valid range, THE App SHALL display an error indicating the acceptable range
4. WHEN the Admin saves the time limit, THE App SHALL store the value in LocalStorage
5. IF no time limit has been configured, THEN THE App SHALL use a default time limit of 30 minutes

### Requirement 5: Test Presentation

**User Story:** As a Test_Taker, I want to see all questions with their answer options, so that I can attempt the mock test.

#### Acceptance Criteria

1. WHEN a Test_Taker opens the Test_Page and questions exist in LocalStorage, THE App SHALL display all questions with their four answer options as selectable radio buttons
2. WHEN no questions exist in LocalStorage, THE App SHALL display a message indicating no test is currently available
3. THE App SHALL display each question with a sequential question number starting from 1
4. THE App SHALL allow the Test_Taker to select exactly one option per question
5. THE App SHALL allow the Test_Taker to change a selected answer before submission
6. THE App SHALL display a submit button to finish the test

### Requirement 6: Test Timer

**User Story:** As a Test_Taker, I want to see a countdown timer during the test, so that I know how much time remains.

#### Acceptance Criteria

1. WHEN the Test_Taker starts the test, THE Timer SHALL begin counting down from the configured time limit
2. THE App SHALL display the Timer in minutes and seconds format (MM:SS) and update the display every second
3. WHILE the Timer is running, THE App SHALL keep the Timer visible at a fixed position on the screen
4. WHEN the Timer reaches zero, THE App SHALL automatically submit the test with the currently selected answers
5. WHILE the Timer has less than 60 seconds remaining, THE App SHALL display the Timer in a visually distinct warning style

### Requirement 7: Test Submission and Scoring

**User Story:** As a Test_Taker, I want to submit my test and see my score, so that I can evaluate my performance.

#### Acceptance Criteria

1. WHEN the Test_Taker clicks the submit button, THE App SHALL calculate the Score by comparing selected answers against correct answer indices
2. WHEN the Timer expires, THE App SHALL calculate the Score using the same logic as manual submission
3. WHEN the Score is calculated, THE App SHALL navigate to the Results_Page and display the Score as correct answers out of total questions
4. THE App SHALL display the Score as both a fraction (e.g., 7/10) and a percentage
5. WHEN the Test_Taker has not answered a question, THE App SHALL treat that question as incorrect during scoring

### Requirement 8: Answer Review

**User Story:** As a Test_Taker, I want to review my answers after submission, so that I can learn from my mistakes.

#### Acceptance Criteria

1. WHEN the Test_Taker is on the Results_Page, THE App SHALL display a review button
2. WHEN the Test_Taker clicks the review button, THE App SHALL display each question with the Test_Taker's selected answer and the correct answer
3. THE App SHALL visually distinguish correct answers from incorrect answers using color coding (green for correct, red for incorrect)
4. THE App SHALL indicate unanswered questions with a distinct visual style
5. WHEN reviewing, THE App SHALL display all questions in the same order as they appeared during the test

### Requirement 9: Test Retry

**User Story:** As a Test_Taker, I want to retry the test, so that I can practice and improve my score.

#### Acceptance Criteria

1. WHEN the Test_Taker is on the Results_Page, THE App SHALL display a retry button
2. WHEN the Test_Taker clicks the retry button, THE App SHALL clear all previously selected answers
3. WHEN the Test_Taker clicks the retry button, THE App SHALL reset the Timer to the configured time limit
4. WHEN the Test_Taker clicks the retry button, THE App SHALL navigate to the Test_Page with a fresh test session

### Requirement 10: Data Persistence in LocalStorage

**User Story:** As an Admin, I want test data to persist across browser sessions, so that configured tests remain available until changed.

#### Acceptance Criteria

1. THE App SHALL store all question data in LocalStorage under a consistent key name
2. THE App SHALL store the time limit configuration in LocalStorage under a consistent key name
3. WHEN the Admin saves new Question_JSON, THE App SHALL overwrite any previously stored question data
4. WHEN the Admin saves a new time limit, THE App SHALL overwrite the previously stored time limit
5. IF LocalStorage is unavailable or full, THEN THE App SHALL display an error message indicating storage is not available
