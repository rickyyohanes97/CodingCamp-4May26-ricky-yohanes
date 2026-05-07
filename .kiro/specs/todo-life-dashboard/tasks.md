# Implementation Plan: Todo Life Dashboard

## Overview

Build the complete dashboard as three files: `index.html`, `css/styles.css`, and `js/app.js`. Tasks follow the JS organisation order defined in the spec — storage helpers first, then each panel in sequence, then wiring everything together in `index.html` and styling in `css/styles.css`.

## Tasks

- [x] 1. Create `js/app.js` — Storage helpers and constants
  - Declare `TASKS_KEY = 'dashboard_tasks'` and `LINKS_KEY = 'dashboard_links'` constants
  - Implement `storageRead(key)` — wraps `localStorage.getItem` + `JSON.parse` in a `try/catch`; returns `[]` on missing key or parse error
  - Implement `storageWrite(key, array)` — serialises array with `JSON.stringify` and calls `localStorage.setItem`
  - No panel calls `localStorage` directly; all access goes through these two helpers
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.7_

- [x] 2. Add Greeting Panel to `js/app.js`
  - [x] 2.1 Implement greeting and formatting functions
    - Implement `getGreeting(hour)` — maps hour (0–23) to one of the four greeting strings using the boundary table (05–11 → "Good Morning", 12–17 → "Good Afternoon", 18–20 → "Good Evening", 21–04 → "Good Night")
    - Implement `formatTime(date)` — returns `"HH:MM:SS"` zero-padded string from a `Date` object
    - Implement `formatDate(date)` — returns `"Weekday, DD Month YYYY"` string from a `Date` object
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_
  - [x] 2.2 Implement `updateGreetingPanel()` and `initGreetingPanel()`
    - `updateGreetingPanel()` — reads `new Date()`, calls the three formatting functions, and sets `#greeting-text`, `#clock-display`, and `#date-display` text content
    - `initGreetingPanel()` — calls `updateGreetingPanel()` immediately, then starts `setInterval(updateGreetingPanel, 1000)`
    - _Requirements: 1.1, 1.2, 1.7_

- [x] 3. Add Focus Timer to `js/app.js`
  - [x] 3.1 Implement timer state variables and display function
    - Declare module-level `let timerInterval = null` and `let timerSeconds = 1500`
    - Implement `formatTimerDisplay(seconds)` — converts total seconds to zero-padded `"MM:SS"` string
    - Implement `renderTimer()` — sets `#timer-display` text content using `formatTimerDisplay(timerSeconds)`
    - _Requirements: 2.1, 2.7_
  - [x] 3.2 Implement timer control functions
    - Implement `onTimerTick()` — decrements `timerSeconds`; when it reaches 0, calls `clearInterval`, sets `timerSeconds = 0`, calls `renderTimer()`, and makes `#timer-complete-msg` visible
    - Implement `startTimer()` — no-op if `timerInterval` is already non-null; otherwise calls `setInterval(onTimerTick, 1000)` and stores the ID
    - Implement `stopTimer()` — calls `clearInterval(timerInterval)` and sets `timerInterval = null`; retains current `timerSeconds`
    - Implement `resetTimer()` — calls `stopTimer()`, sets `timerSeconds = 1500`, hides `#timer-complete-msg`, calls `renderTimer()`
    - _Requirements: 2.2, 2.3, 2.4, 2.5, 2.6, 2.8_
  - [x] 3.3 Implement `initFocusTimer()`
    - Attaches `click` handlers on `#timer-start`, `#timer-stop`, and `#timer-reset` to call `startTimer`, `stopTimer`, and `resetTimer` respectively
    - Calls `renderTimer()` to set the initial `25:00` display
    - _Requirements: 2.1, 2.2, 2.4, 2.5_

- [x] 4. Add Todo List to `js/app.js`
  - [x] 4.1 Implement task data functions
    - Declare module-level `let tasks = []`
    - Implement `loadTasks()` — calls `storageRead(TASKS_KEY)` and assigns result to `tasks`
    - Implement `saveTasks()` — calls `storageWrite(TASKS_KEY, tasks)`
    - _Requirements: 3.11, 3.12, 5.1, 5.3, 5.4_
  - [x] 4.2 Implement `renderTasks()`
    - Clears `#task-list` and re-renders all items in `tasks` from scratch
    - Each `<li class="task-item">` contains: a checkbox (`.task-checkbox`) reflecting `done` state, a `<span class="task-text">` with the task text, an edit button (`.task-edit-btn`), and a delete button (`.task-delete-btn`)
    - Apply a distinct visual class (e.g. `done`) to the `<li>` when `task.done === true` so CSS can apply strikethrough
    - _Requirements: 3.8, 3.11, 3.12_
  - [x] 4.3 Implement `addTask(text)`, `deleteTask(id)`, and `toggleTask(id)`
    - `addTask(text)` — trims input; rejects (retains focus on `#task-input`) if empty/whitespace; otherwise pushes `{ id: Date.now().toString(), text, done: false }`, calls `saveTasks()` and `renderTasks()`, clears `#task-input`
    - `deleteTask(id)` — filters `tasks` by id, calls `saveTasks()` and `renderTasks()`
    - `toggleTask(id)` — flips `done` on the matching task, calls `saveTasks()` and `renderTasks()`
    - _Requirements: 3.2, 3.3, 3.7, 3.9, 3.10_
  - [x] 4.4 Implement `startEditTask(id)` and `confirmEditTask(id, newText)`
    - `startEditTask(id)` — replaces the task item's display span with an `<input class="task-edit-input">` pre-filled with current text and a save button (`.task-save-btn`); hides the edit and delete buttons
    - `confirmEditTask(id, newText)` — trims `newText`; if empty/whitespace, restores original text and exits edit mode without mutating `tasks` or calling `saveTasks()`; otherwise updates `tasks[i].text`, calls `saveTasks()` and `renderTasks()`
    - _Requirements: 3.4, 3.5, 3.6_
  - [x] 4.5 Implement `initTodoList()`
    - Calls `loadTasks()` then `renderTasks()`
    - Attaches a `click` handler on `#task-add-btn` that calls `addTask(#task-input.value)`
    - Attaches a `keydown` handler on `#task-input` that calls `addTask` when Enter is pressed
    - Uses event delegation on `#task-list` to handle `.task-checkbox` change, `.task-edit-btn` click, `.task-delete-btn` click, and `.task-save-btn` click
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.7, 3.9, 3.11_

- [x] 5. Add Quick Links to `js/app.js`
  - [x] 5.1 Implement link data functions
    - Declare module-level `let links = []`
    - Implement `loadLinks()` — calls `storageRead(LINKS_KEY)` and assigns result to `links`
    - Implement `saveLinks()` — calls `storageWrite(LINKS_KEY, links)`
    - _Requirements: 4.7, 4.8, 5.2, 5.3, 5.4_
  - [x] 5.2 Implement `renderLinks()`
    - Clears `#link-list` and re-renders all items in `links` from scratch
    - Each entry renders as an `<a class="link-btn" href="{url}" target="_blank" rel="noopener noreferrer">` with the label text, plus a delete button (`.link-delete-btn`)
    - _Requirements: 4.4, 4.7, 4.8_
  - [x] 5.3 Implement `addLink(label, url)` and `deleteLink(id)`
    - `addLink(label, url)` — trims both inputs; rejects if either is empty/whitespace (indicate the missing field by adding an error class or placeholder hint to the offending input); otherwise pushes `{ id: Date.now().toString(), label, url }`, calls `saveLinks()` and `renderLinks()`, clears both inputs
    - `deleteLink(id)` — filters `links` by id, calls `saveLinks()` and `renderLinks()`
    - _Requirements: 4.2, 4.3, 4.5, 4.6_
  - [x] 5.4 Implement `initQuickLinks()`
    - Calls `loadLinks()` then `renderLinks()`
    - Attaches a `click` handler on `#link-add-btn` that calls `addLink(#link-label-input.value, #link-url-input.value)`
    - Uses event delegation on `#link-list` to handle `.link-delete-btn` click
    - _Requirements: 4.1, 4.2, 4.3, 4.5, 4.7_

- [x] 6. Add Init block to `js/app.js`
  - Add the `DOMContentLoaded` listener at the bottom of `app.js`
  - Call `initGreetingPanel()`, `initFocusTimer()`, `initTodoList()`, and `initQuickLinks()` inside the listener in that order
  - _Requirements: 6.1, 6.5_

- [x] 7. Checkpoint — verify `js/app.js` is complete and self-consistent
  - Confirm all functions are defined before they are called
  - Confirm no panel references `localStorage` directly (only via `storageRead`/`storageWrite`)
  - Confirm the init block calls all four panel init functions
  - Ask the user if any questions arise before proceeding to HTML

- [x] 8. Create `index.html`
  - [x] 8.1 Write the HTML skeleton
    - `<!DOCTYPE html>`, `<html lang="en">`, `<head>` with `<meta charset="UTF-8">`, `<meta name="viewport" content="width=device-width, initial-scale=1.0">`, `<title>`, and the single `<link rel="stylesheet" href="css/styles.css">` tag
    - `<body>` with a single `<script src="js/app.js" defer></script>` tag — no inline scripts, no inline styles
    - _Requirements: 6.4, 6.5, 7.3, 7.4_
  - [x] 8.2 Add the Greeting Panel markup
    - A `<section>` (or `<div>`) containing `<span id="greeting-text">`, `<span id="clock-display">`, and `<span id="date-display">`
    - _Requirements: 1.1, 1.2, 6.1_
  - [x] 8.3 Add the Focus Timer markup
    - A `<section>` containing `<span id="timer-display">`, `<button id="timer-start">`, `<button id="timer-stop">`, `<button id="timer-reset">`, and `<p id="timer-complete-msg">` (initially hidden via a CSS class)
    - _Requirements: 2.1, 2.6, 6.1_
  - [x] 8.4 Add the Todo List markup
    - A `<section>` containing `<input id="task-input">`, `<button id="task-add-btn">`, and `<ul id="task-list">`
    - _Requirements: 3.1, 6.1_
  - [x] 8.5 Add the Quick Links markup
    - A `<section>` containing `<input id="link-label-input">`, `<input id="link-url-input">`, `<button id="link-add-btn">`, and `<div id="link-list">`
    - _Requirements: 4.1, 6.1_

- [x] 9. Create `css/styles.css`
  - [x] 9.1 Write base and layout styles
    - CSS reset/normalise (box-sizing, margin, padding)
    - Body background, font family, and base font size
    - Grid or flexbox layout that places all four panels on one page without requiring navigation
    - _Requirements: 6.1, 6.2, 6.3, 6.6_
  - [x] 9.2 Write Greeting Panel styles
    - Style `#greeting-text`, `#clock-display`, and `#date-display` with readable typography and sufficient contrast
    - _Requirements: 6.2, 6.3_
  - [x] 9.3 Write Focus Timer styles
    - Style `#timer-display` prominently (large font)
    - Style the three control buttons consistently
    - Style `#timer-complete-msg` as hidden by default (e.g. `display: none`) and visible when the JS adds an active class
    - _Requirements: 2.6, 6.2, 6.3_
  - [x] 9.4 Write Todo List styles
    - Style `#task-list` items, including the `.done` state with strikethrough text
    - Style the add input and button, edit input, and action buttons
    - _Requirements: 3.8, 6.2, 6.3_
  - [x] 9.5 Write Quick Links styles
    - Style `.link-btn` as a clearly clickable button/badge
    - Style the label and URL inputs and the add button
    - _Requirements: 6.2, 6.3_
  - [x] 9.6 Write section heading styles
    - Ensure section headings are visually distinct from content (size, weight, or colour)
    - _Requirements: 6.2_

- [ ] 10. Final checkpoint — review all three files together
  - Confirm every HTML `id` and `class` referenced in `js/app.js` exists in `index.html`
  - Confirm every CSS selector targets an element that exists in `index.html`
  - Confirm `index.html` links to `css/styles.css` and `js/app.js` with the correct relative paths
  - Confirm the app works when `index.html` is opened via `file://` (no server required)
  - Ask the user if any questions arise.

## Notes

- Tasks marked with `*` are optional — none are present here as no test tasks are included per project constraints
- Each task references specific requirements for traceability
- Checkpoints (tasks 7 and 10) ensure incremental validation before moving to the next file
- All three files must be complete before the dashboard is functional — `index.html` depends on the IDs defined in the JS, and the JS depends on those same IDs existing in the HTML
