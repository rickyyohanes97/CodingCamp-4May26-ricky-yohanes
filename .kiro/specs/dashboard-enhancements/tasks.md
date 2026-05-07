# Implementation Plan: Dashboard Enhancements

## Overview

Five enhancements are added to the three existing files (`index.html`, `css/styles.css`, `js/app.js`). No new files are created. Each task builds incrementally on the previous, ending with the init wiring that ties everything together.

## Tasks

- [x] 1. Extend storage helpers and add new storage key constants
  - Add `THEME_KEY`, `USER_NAME_KEY`, `TIMER_DURATION_KEY`, and `SORT_ORDER_KEY` constants to the top of the storage section in `js/app.js`
  - Implement `storageReadValue(key, defaultValue)` — reads a scalar string from `localStorage`, returning `defaultValue` when the key is absent
  - Implement `storageWriteValue(key, value)` — writes a scalar string to `localStorage`
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 2. Implement Light / Dark Mode
  - Add `data-theme="dark"` attribute to `<html>` in `index.html`
  - Add the theme toggle `<button id="theme-toggle">` as the first child of `<body>`, before `.dashboard-grid`
  - Add the `[data-theme="light"]` CSS custom property override block to `css/styles.css` (after the `:root` block)
  - Add `.btn-theme-toggle` positioning styles to `css/styles.css` (fixed, top-right, z-index 100)
  - Add `let currentTheme = 'dark'` state variable in `js/app.js`
  - Implement `applyTheme(theme)` — sets `data-theme` on `<html>`, updates `#theme-toggle` `aria-label` and icon (☀️ for dark, 🌙 for light)
  - Implement `toggleTheme()` — flips `currentTheme`, calls `applyTheme`, persists via `storageWriteValue`
  - Implement `initTheme()` — reads stored theme (default `'dark'`), validates against `'dark'`/`'light'`, calls `applyTheme`, attaches click handler to `#theme-toggle`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [x] 3. Implement Custom Name in Greeting
  - Add the name input row (`<div class="name-input-row">` containing `#name-input` and `#name-save-btn`) inside `.panel-greeting` in `index.html`, below `#date-display`
  - Add `let userName = ''` state variable in `js/app.js`
  - Modify `updateGreetingPanel()` to build the display string as `"${greeting}, ${userName.trim()}"` when `userName` is non-empty, or just `greeting` when it is empty/whitespace
  - Implement `saveUserName(rawName)` — trims input, updates `userName`, persists via `storageWriteValue`, calls `updateGreetingPanel()`
  - Extend `initGreetingPanel()` to load `userName` from storage on startup and attach a click handler to `#name-save-btn` that calls `saveUserName`
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

  - [x] 4. Implement Configurable Pomodoro Duration
  - Add the duration input row (`<div class="duration-input-row">` containing `#duration-input`, `#duration-save-btn`, and `#duration-error`) inside `.panel-timer` in `index.html`, below the timer controls
  - Add `let timerDurationMinutes = 25` state variable in `js/app.js`
  - Modify `resetTimer()` to use `timerDurationMinutes * 60` instead of the hardcoded `1500`
  - Implement `setTimerDuration(rawValue)` — validates with `parseInt` and range check (1–180, whole number only); on valid input: updates `timerDurationMinutes`, calls `stopTimer()` then `resetTimer()`, persists via `storageWriteValue`, hides `#duration-error`; on invalid input: shows `#duration-error` with message "Please enter a whole number between 1 and 180."
  - Extend `initFocusTimer()` to load `timerDurationMinutes` from storage (with fallback to 25 for malformed values), initialise `timerSeconds = timerDurationMinutes * 60`, and attach a click handler to `#duration-save-btn`
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8_

  - [ ] 5. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement Duplicate Task Prevention
  - Modify `addTask(text)` in `js/app.js` to perform a case-insensitive, trim-normalised duplicate check (`tasks.some(t => t.text.toLowerCase() === normalised)`) before adding; on duplicate: add `input-error` class to `#task-input`, retain focus, and return without mutating `tasks` or writing to storage; clear `input-error` on the next `input` event
  - Modify `confirmEditTask(id, newText)` to perform the same duplicate check excluding the task being edited (`t.id !== id`); on duplicate: add `input-error` class to `.task-edit-input` and return without mutating `tasks` or writing to storage; clear `input-error` on the next `input` event on that field
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_


- [x] 7. Implement Task Sorting
  - Add the sort control row (`<div class="sort-control-row">` containing `<label for="sort-select">` and `<select id="sort-select">` with five `<option>` elements: `default`, `name-asc`, `name-desc`, `incomplete-first`, `complete-first`) inside `.panel-todo` in `index.html`, between the task input row and `#task-list`
  - Add `.sort-control-row` and `.sort-select` styles to `css/styles.css`
  - Add `let activeSortOrder = 'default'` state variable in `js/app.js`
  - Implement `getSortedTasks()` — returns a shallow copy of `tasks` sorted according to `activeSortOrder` using `localeCompare` for name sorts and `Number(done)` comparison for status sorts; returns unsorted copy for `'default'`
  - Modify `renderTasks()` to iterate over `getSortedTasks()` instead of `tasks` directly
  - Extend `initTodoList()` to load `activeSortOrder` from storage (validated against `VALID_SORT_ORDERS`, fallback to `'default'`), set `#sort-select` value, and attach a `change` handler that updates `activeSortOrder`, persists via `storageWriteValue`, and calls `renderTasks()`
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8_

  - [x] 8. Wire everything together in init
  - Modify the `DOMContentLoaded` handler in `js/app.js` to call `initTheme()` first, before all other init calls, to prevent a flash of the wrong theme
  - Verify the final call order is: `initTheme()`, `initGreetingPanel()`, `initFocusTimer()`, `initTodoList()`, `initQuickLinks()`
  - _Requirements: 1.4, 2.5, 3.5, 5.4_

- [ ] 9. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- The design document uses no pseudocode — all implementation is vanilla JS (ES6+), no frameworks or build tools
- Property tests reference the numbered properties in the design document's "Correctness Properties" section
- Sort is render-only: `getSortedTasks()` never modifies the `tasks` array; insertion order is always preserved in storage
- `initTheme()` must run before any other init to prevent a flash of the wrong theme on load
