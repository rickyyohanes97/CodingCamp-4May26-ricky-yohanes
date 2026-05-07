# Requirements Document

## Introduction

The Todo List Life Dashboard is a client-side web application built with HTML, CSS, and Vanilla JavaScript. It provides a personal productivity hub accessible from any modern browser, requiring no backend server or complex setup. The dashboard combines a live greeting with time/date display, a Pomodoro-style focus timer, a persistent to-do list, and a customizable quick-links panel. All data is stored in the browser's Local Storage, making the app fully self-contained and usable as a standalone web page or browser extension.

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **Greeting_Panel**: The UI section that displays the current time, date, and a time-of-day greeting message.
- **Focus_Timer**: The UI section that implements a 25-minute countdown timer with start, stop, and reset controls.
- **Todo_List**: The UI section that manages a collection of user-defined tasks.
- **Task**: A single to-do item with a text description and a completion state (done / not done).
- **Quick_Links**: The UI section that displays a set of user-defined shortcut buttons, each opening a URL in a new browser tab.
- **Link**: A single quick-link entry consisting of a label and a URL.
- **Storage**: The browser's Local Storage API used to persist all user data client-side.
- **Modern_Browser**: Chrome, Firefox, Edge, or Safari in a current stable release.

---

## Requirements

### Requirement 1: Live Greeting and Date/Time Display

**User Story:** As a user, I want to see the current time, date, and a contextual greeting when I open the Dashboard, so that I have an immediate sense of the time of day without checking another app.

#### Acceptance Criteria

1. THE Greeting_Panel SHALL display the current time updated every second.
2. THE Greeting_Panel SHALL display the current date including the day of the week, month, day number, and year.
3. WHEN the local hour is between 05:00 and 11:59, THE Greeting_Panel SHALL display the greeting "Good Morning".
4. WHEN the local hour is between 12:00 and 17:59, THE Greeting_Panel SHALL display the greeting "Good Afternoon".
5. WHEN the local hour is between 18:00 and 20:59, THE Greeting_Panel SHALL display the greeting "Good Evening".
6. WHEN the local hour is between 21:00 and 04:59, THE Greeting_Panel SHALL display the greeting "Good Night".
7. THE Greeting_Panel SHALL update the greeting automatically when the local hour crosses a boundary without requiring a page reload.

---

### Requirement 2: Focus Timer

**User Story:** As a user, I want a 25-minute countdown timer with start, stop, and reset controls, so that I can use the Pomodoro technique to manage focused work sessions.

#### Acceptance Criteria

1. THE Focus_Timer SHALL initialise with a countdown value of 25 minutes and 00 seconds (25:00).
2. WHEN the user activates the start control, THE Focus_Timer SHALL begin counting down one second at a time.
3. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL update the displayed time every second.
4. WHEN the user activates the stop control, THE Focus_Timer SHALL pause the countdown and retain the current remaining time.
5. WHEN the user activates the reset control, THE Focus_Timer SHALL stop any active countdown and restore the displayed time to 25:00.
6. WHEN the countdown reaches 00:00, THE Focus_Timer SHALL stop automatically and display a visual indication that the session has ended.
7. WHILE the Focus_Timer is counting down, THE Focus_Timer SHALL display the remaining time in MM:SS format.
8. IF the user activates the start control while the Focus_Timer is already counting down, THEN THE Focus_Timer SHALL ignore the duplicate activation and continue the current countdown.

---

### Requirement 3: To-Do List

**User Story:** As a user, I want to add, edit, mark as done, and delete tasks in a persistent to-do list, so that I can track my work items across browser sessions.

#### Acceptance Criteria

1. THE Todo_List SHALL provide an input field and a submission control that allows the user to add a new Task.
2. WHEN the user submits a non-empty task description, THE Todo_List SHALL append the new Task to the list and clear the input field.
3. IF the user attempts to submit an empty or whitespace-only task description, THEN THE Todo_List SHALL reject the submission and retain focus on the input field.
4. WHEN the user activates the edit control for a Task, THE Todo_List SHALL allow the user to modify the Task's text description inline.
5. WHEN the user confirms an edit with a non-empty description, THE Todo_List SHALL save the updated text and exit edit mode.
6. IF the user confirms an edit with an empty or whitespace-only description, THEN THE Todo_List SHALL reject the change and restore the previous text.
7. WHEN the user activates the completion toggle for a Task, THE Todo_List SHALL change the Task's completion state from not-done to done, or from done to not-done.
8. WHEN a Task is in the done state, THE Todo_List SHALL apply a distinct visual style (such as strikethrough text) to differentiate it from not-done tasks.
9. WHEN the user activates the delete control for a Task, THE Todo_List SHALL remove that Task from the list permanently.
10. WHEN any Task is added, edited, toggled, or deleted, THE Todo_List SHALL persist the updated task collection to Storage immediately.
11. WHEN the Dashboard loads, THE Todo_List SHALL read the task collection from Storage and render all previously saved Tasks.
12. IF Storage contains no task data, THEN THE Todo_List SHALL render an empty list with no error.

---

### Requirement 4: Quick Links

**User Story:** As a user, I want to save and display shortcut buttons for my favourite websites, so that I can open them quickly from the Dashboard without typing URLs.

#### Acceptance Criteria

1. THE Quick_Links SHALL provide controls that allow the user to add a new Link by entering a label and a URL.
2. WHEN the user submits a Link with a non-empty label and a non-empty URL, THE Quick_Links SHALL display a new button for that Link.
3. IF the user attempts to submit a Link with an empty label or an empty URL, THEN THE Quick_Links SHALL reject the submission and indicate which field is missing.
4. WHEN the user activates a Link button, THE Quick_Links SHALL open the associated URL in a new browser tab.
5. WHEN the user activates the delete control for a Link, THE Quick_Links SHALL remove that Link button from the panel permanently.
6. WHEN any Link is added or deleted, THE Quick_Links SHALL persist the updated link collection to Storage immediately.
7. WHEN the Dashboard loads, THE Quick_Links SHALL read the link collection from Storage and render all previously saved Link buttons.
8. IF Storage contains no link data, THEN THE Quick_Links SHALL render an empty panel with no error.

---

### Requirement 5: Data Persistence and Storage

**User Story:** As a user, I want all my tasks and quick links to survive page reloads and browser restarts, so that I never lose my data between sessions.

#### Acceptance Criteria

1. THE Storage SHALL store the task collection under a dedicated, fixed key in Local Storage.
2. THE Storage SHALL store the link collection under a separate dedicated, fixed key in Local Storage.
3. WHEN data is written to Storage, THE Storage SHALL serialise the collection as a JSON string.
4. WHEN data is read from Storage, THE Storage SHALL deserialise the JSON string back into the corresponding collection.
5. FOR ALL valid task collections, serialising then deserialising SHALL produce a collection equivalent to the original (round-trip property).
6. FOR ALL valid link collections, serialising then deserialising SHALL produce a collection equivalent to the original (round-trip property).
7. IF Storage returns a malformed or unparseable value, THEN THE Storage SHALL treat the result as an empty collection and not throw an unhandled error.

---

### Requirement 6: Layout and Visual Design

**User Story:** As a user, I want a clean, visually clear single-page layout, so that I can find and use each section of the Dashboard without confusion.

#### Acceptance Criteria

1. THE Dashboard SHALL present all four panels (Greeting_Panel, Focus_Timer, Todo_List, Quick_Links) on a single HTML page without requiring navigation between pages.
2. THE Dashboard SHALL apply a consistent visual hierarchy so that section headings are visually distinct from content.
3. THE Dashboard SHALL use readable typography with sufficient contrast between text and background colours.
4. THE Dashboard SHALL load all styles from exactly one CSS file located in the `css/` directory.
5. THE Dashboard SHALL load all behaviour from exactly one JavaScript file located in the `js/` directory.
6. WHEN the Dashboard is rendered in a Modern_Browser, THE Dashboard SHALL display without layout errors or unstyled content.

---

### Requirement 7: Browser Compatibility and Deployment

**User Story:** As a user, I want the Dashboard to work in any modern browser without installation or a server, so that I can use it immediately by opening the HTML file.

#### Acceptance Criteria

1. THE Dashboard SHALL function correctly when opened as a local file (`file://` protocol) in a Modern_Browser.
2. THE Dashboard SHALL function correctly when served over HTTP or HTTPS from any static file host.
3. THE Dashboard SHALL not require any build step, package manager, or server-side runtime to operate.
4. THE Dashboard SHALL use only Web APIs available natively in Modern_Browsers without polyfills or third-party libraries.
