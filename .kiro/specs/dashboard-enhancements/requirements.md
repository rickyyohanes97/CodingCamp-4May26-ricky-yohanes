# Requirements Document

## Introduction

This document covers five enhancements to the existing Todo Life Dashboard — a client-side, single-page web application built with vanilla HTML, CSS, and JavaScript. The enhancements improve personalisation, usability, and data integrity without introducing any new dependencies or changing the single-file architecture.

The five features are:

1. **Light / Dark mode** — a toggle that switches between a light and a dark colour theme, with the user's preference persisted across sessions.
2. **Custom name in greeting** — the user can set their name so the greeting reads e.g. "Good Morning, Alex" instead of just "Good Morning".
3. **Configurable Pomodoro duration** — the user can change the focus timer's starting duration rather than being locked to 25 minutes.
4. **Duplicate task prevention** — the system rejects adding a task whose text already exists in the list (case-insensitive comparison).
5. **Task sorting** — the user can sort the task list by task name (alphabetically) or by completion status.

All new user preferences and settings are persisted in the browser's Local Storage.

---

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **Theme**: The active colour scheme applied to the Dashboard — either `light` or `dark`.
- **Theme_Toggle**: The UI control that switches between the light and dark themes.
- **Greeting_Panel**: The UI section that displays the current time, date, and a time-of-day greeting message.
- **User_Name**: The optional display name entered by the user, shown as part of the greeting.
- **Name_Setting**: The UI control that allows the user to enter or update their display name.
- **Focus_Timer**: The UI section that implements a configurable countdown timer with start, stop, and reset controls.
- **Timer_Duration**: The starting value of the Focus_Timer countdown, expressed in whole minutes. Defaults to 25 minutes.
- **Duration_Setting**: The UI control that allows the user to change the Timer_Duration.
- **Todo_List**: The UI section that manages a collection of user-defined tasks.
- **Task**: A single to-do item with a text description and a completion state (done / not done).
- **Sort_Control**: The UI control that allows the user to choose the active sort order for the Todo_List.
- **Storage**: The browser's Local Storage API used to persist all user data client-side.
- **Modern_Browser**: Chrome, Firefox, Edge, or Safari in a current stable release.

---

## Requirements

### Requirement 1: Light / Dark Mode

**User Story:** As a user, I want to toggle between a light and a dark colour theme, so that I can use the Dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a Theme_Toggle control that is always visible on the page.
2. WHEN the user activates the Theme_Toggle, THE Dashboard SHALL switch the active Theme from `dark` to `light`, or from `light` to `dark`.
3. WHEN the Theme changes, THE Dashboard SHALL apply the new colour scheme to all panels immediately without a page reload.
4. WHEN the Dashboard loads, THE Dashboard SHALL read the persisted Theme from Storage and apply it before rendering any content, preventing a flash of the wrong theme.
5. WHEN the user activates the Theme_Toggle, THE Dashboard SHALL persist the new Theme value to Storage immediately.
6. IF Storage contains no Theme value, THEN THE Dashboard SHALL apply the `dark` theme as the default.
7. THE Dashboard SHALL maintain readable text contrast in both the `light` and `dark` themes, meeting a minimum contrast ratio of 4.5:1 for normal text.

---

### Requirement 2: Custom Name in Greeting

**User Story:** As a user, I want to set my name so that the greeting addresses me personally, so that the Dashboard feels more welcoming.

#### Acceptance Criteria

1. THE Greeting_Panel SHALL provide a Name_Setting control that allows the user to enter or update their display name.
2. WHEN the user submits a non-empty name via the Name_Setting, THE Greeting_Panel SHALL update the greeting to the format "[Greeting], [User_Name]" (e.g. "Good Morning, Alex").
3. WHEN the user submits an empty or whitespace-only name via the Name_Setting, THE Greeting_Panel SHALL revert the greeting to the format "[Greeting]" without a name suffix.
4. WHEN the user submits a name via the Name_Setting, THE Greeting_Panel SHALL persist the User_Name to Storage immediately.
5. WHEN the Dashboard loads, THE Greeting_Panel SHALL read the User_Name from Storage and include it in the greeting if a non-empty value is present.
6. IF Storage contains no User_Name value, THEN THE Greeting_Panel SHALL display the greeting without a name suffix.
7. WHEN the greeting text updates due to an hour boundary crossing, THE Greeting_Panel SHALL preserve the current User_Name in the updated greeting.

---

### Requirement 3: Configurable Pomodoro Duration

**User Story:** As a user, I want to set a custom focus timer duration, so that I can adapt the timer to work sessions of different lengths.

#### Acceptance Criteria

1. THE Focus_Timer SHALL provide a Duration_Setting control that allows the user to enter a Timer_Duration in whole minutes.
2. WHEN the user submits a Timer_Duration that is a whole number between 1 and 180 inclusive, THE Focus_Timer SHALL update the starting countdown value to that number of minutes and 00 seconds.
3. IF the user submits a Timer_Duration that is not a whole number, is less than 1, or is greater than 180, THEN THE Focus_Timer SHALL reject the value, retain the current Timer_Duration, and indicate the valid range to the user.
4. WHEN the user submits a valid Timer_Duration, THE Focus_Timer SHALL persist the new Timer_Duration to Storage immediately.
5. WHEN the Dashboard loads, THE Focus_Timer SHALL read the Timer_Duration from Storage and initialise the countdown to that value.
6. IF Storage contains no Timer_Duration value, THEN THE Focus_Timer SHALL initialise the countdown to 25 minutes and 00 seconds.
7. WHEN the user submits a new Timer_Duration while the Focus_Timer is counting down, THE Focus_Timer SHALL stop the active countdown and reset to the new Timer_Duration.
8. WHEN the user activates the reset control, THE Focus_Timer SHALL restore the countdown to the current Timer_Duration (not necessarily 25:00).

---

### Requirement 4: Prevent Duplicate Tasks

**User Story:** As a user, I want the system to prevent me from adding a task that already exists, so that my task list stays clean and free of accidental duplicates.

#### Acceptance Criteria

1. WHEN the user submits a task description whose text, after trimming whitespace, matches the text of any existing Task using a case-insensitive comparison, THE Todo_List SHALL reject the submission.
2. WHEN a duplicate submission is rejected, THE Todo_List SHALL retain focus on the task input field and indicate to the user that the task already exists.
3. WHEN a duplicate submission is rejected, THE Todo_List SHALL leave the task collection unchanged and SHALL NOT write to Storage.
4. WHEN the user edits an existing Task and confirms a new text that, after trimming, matches the text of a different existing Task using a case-insensitive comparison, THE Todo_List SHALL reject the edit and indicate to the user that the task already exists.
5. WHEN a duplicate edit is rejected, THE Todo_List SHALL leave the task collection unchanged and SHALL NOT write to Storage.

---

### Requirement 5: Sort Tasks

**User Story:** As a user, I want to sort my task list by name or by completion status, so that I can quickly find and prioritise my tasks.

#### Acceptance Criteria

1. THE Todo_List SHALL provide a Sort_Control that allows the user to select a sort order from the following options: default (insertion order), name ascending (A → Z), name descending (Z → A), incomplete tasks first, completed tasks first.
2. WHEN the user selects a sort order via the Sort_Control, THE Todo_List SHALL re-render the task list in the chosen order immediately.
3. WHEN the user selects a sort order via the Sort_Control, THE Todo_List SHALL persist the chosen sort order to Storage immediately.
4. WHEN the Dashboard loads, THE Todo_List SHALL read the persisted sort order from Storage and render the task list in that order.
5. IF Storage contains no sort order value, THEN THE Todo_List SHALL render the task list in default (insertion) order.
6. WHEN a new Task is added while a non-default sort order is active, THE Todo_List SHALL re-render the list in the currently active sort order after the addition.
7. WHEN a Task is edited, toggled, or deleted while a non-default sort order is active, THE Todo_List SHALL re-render the list in the currently active sort order after the mutation.
8. THE Sort_Control SHALL NOT alter the underlying storage order of tasks; sorting SHALL be applied only at render time.

---

### Requirement 6: Settings Persistence

**User Story:** As a user, I want all my preferences (theme, name, timer duration, sort order) to survive page reloads, so that I never have to reconfigure the Dashboard after closing the browser.

#### Acceptance Criteria

1. THE Storage SHALL store the active Theme under a dedicated, fixed key in Local Storage.
2. THE Storage SHALL store the User_Name under a dedicated, fixed key in Local Storage.
3. THE Storage SHALL store the Timer_Duration under a dedicated, fixed key in Local Storage.
4. THE Storage SHALL store the active sort order under a dedicated, fixed key in Local Storage.
5. FOR ALL valid Theme values, serialising then deserialising SHALL produce a value equivalent to the original (round-trip property).
6. FOR ALL valid User_Name strings, serialising then deserialising SHALL produce a string equivalent to the original (round-trip property).
7. FOR ALL valid Timer_Duration values, serialising then deserialising SHALL produce a value equivalent to the original (round-trip property).
8. IF Storage returns a malformed or unrecognised value for any preference key, THEN THE Storage SHALL fall back to the default value for that preference and SHALL NOT throw an unhandled error.
