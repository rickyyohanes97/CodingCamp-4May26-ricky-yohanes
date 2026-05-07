# Design Document — Dashboard Enhancements

## Overview

This document describes the technical design for five enhancements to the existing Todo Life Dashboard. The dashboard is a zero-dependency, single-page web application (vanilla HTML/CSS/JS) that runs entirely in the browser. All state is persisted in `localStorage` as JSON strings.

The five enhancements are:

1. **Light / Dark Mode** — a theme toggle that switches between two colour schemes, persisted across sessions, defaulting to dark.
2. **Custom Name in Greeting** — the user can enter their name so the greeting reads "Good Morning, Alex" instead of "Good Morning".
3. **Configurable Pomodoro Duration** — the user can set the focus timer's starting duration (1–180 minutes), persisted across sessions.
4. **Duplicate Task Prevention** — adding or editing a task is rejected if the trimmed, case-insensitive text already exists in the list.
5. **Task Sorting** — five sort options (default, name A→Z, name Z→A, incomplete first, complete first), applied at render time only, persisted across sessions.

All changes are confined to the three existing files: `index.html`, `css/styles.css`, and `js/app.js`. No new files, dependencies, or build steps are introduced.

---

## Architecture

The existing architecture is unchanged: event-driven, module-per-panel, single JS file. Each enhancement slots into the panel it belongs to and follows the same patterns already established:

- **Read from `localStorage` on init** — each new preference is loaded during the panel's `init` function.
- **Write to `localStorage` on mutation** — every user action that changes a preference immediately persists it.
- **Full re-render on mutation** — the task list continues to be fully re-rendered after any mutation; the sort order is applied inside `renderTasks`.
- **CSS custom properties for theming** — the light/dark toggle works by swapping a `data-theme` attribute on `<html>`, which activates a second set of CSS custom property values defined in a `[data-theme="light"]` selector block.

```
┌─────────────────────────────────────────────────────────────────┐
│                          index.html                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  <html data-theme="dark|light">                          │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  [Theme Toggle btn]  ← new, lives outside the grid              │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │ Greeting     │  │ Focus Timer  │  │  Todo List           │   │
│  │ + Name input │  │ + Duration   │  │  + Sort control      │   │
│  │              │  │   input      │  │  + Duplicate check   │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│  ┌──────────────┐                                                │
│  │ Quick Links  │  (unchanged)                                   │
│  └──────────────┘                                                │
└─────────────────────────────────────────────────────────────────┘
         │                                         │
         ▼                                         ▼
  css/styles.css                              js/app.js
  :root { dark vars }                         Section 0: new storage keys
  [data-theme="light"] { light vars }         Section 1: storage helpers (extended)
                                              Section 2: theme (new)
                                              Section 3: greeting panel (extended)
                                              Section 4: focus timer (extended)
                                              Section 5: todo list (extended)
                                              Section 6: quick links (unchanged)
                                              Section 7: init (extended)
```

**Key design decisions:**

- **`data-theme` attribute on `<html>`** — CSS custom properties are redefined under `[data-theme="light"]`. Switching themes is a single `setAttribute` call; no class toggling, no inline styles. This approach avoids a flash of the wrong theme because the attribute is set synchronously before any rendering occurs.
- **Sort is render-only** — the `tasks` array is never reordered in memory. `renderTasks` derives a display order by sorting a shallow copy of `tasks` according to the active sort key. The underlying insertion order is always preserved in storage.
- **Duplicate check is case-insensitive, trim-normalised** — both `addTask` and `confirmEditTask` compare `trimmed.toLowerCase()` against every existing task's `text.toLowerCase()`. For edits, the task being edited is excluded from the comparison so a user can save an unchanged text without a false duplicate error.
- **Timer duration as minutes in storage** — `Timer_Duration` is stored as a plain integer (number of minutes). On load it is multiplied by 60 to initialise `timerSeconds`. This keeps the stored value human-readable and avoids a seconds-vs-minutes mismatch.
- **New storage helper for scalar values** — the existing `storageRead`/`storageWrite` helpers are designed for arrays. Two new helpers, `storageReadValue` and `storageWriteValue`, handle reading and writing scalar preferences (strings, numbers) with a fallback default.

---

## Components and Interfaces

### Storage Helpers (extended)

Two new helpers are added alongside the existing array helpers. No existing helper is modified.

```js
/**
 * Read a scalar value from localStorage.
 * Returns the stored string, or `defaultValue` if the key is absent.
 *
 * @param {string} key          - The localStorage key to read.
 * @param {string} defaultValue - Fallback value when the key is absent or empty.
 * @returns {string}
 */
function storageReadValue(key, defaultValue)  // → string

/**
 * Write a scalar value to localStorage.
 *
 * @param {string} key   - The localStorage key to write.
 * @param {string} value - The value to store.
 * @returns {void}
 */
function storageWriteValue(key, value)  // → void
```

New storage key constants:

```js
const THEME_KEY         = 'dashboard_theme';        // 'dark' | 'light'
const USER_NAME_KEY     = 'dashboard_user_name';    // string (may be empty)
const TIMER_DURATION_KEY = 'dashboard_timer_duration'; // integer string, minutes
const SORT_ORDER_KEY    = 'dashboard_sort_order';   // one of the SORT_* constants
```

---

### Theme (new section)

A new section in `app.js` (inserted before the Greeting Panel section) manages the light/dark theme.

**HTML changes:**

A theme toggle button is added to `index.html` outside the `.dashboard-grid`, at the top of `<body>`:

```html
<button id="theme-toggle" class="btn btn-theme-toggle" type="button" aria-label="Switch to light mode">
  ☀️
</button>
```

The `<html>` element gains a `data-theme` attribute set by JS on load:

```html
<html lang="en" data-theme="dark">
```

**CSS changes:**

The existing `:root` block already defines the dark palette. A new `[data-theme="light"]` block redefines the same custom properties with light values:

```css
[data-theme="light"] {
  --colour-bg:           #f5f7fa;
  --colour-surface:      #ffffff;
  --colour-surface-alt:  #eef1f7;
  --colour-border:       #d0d7e3;
  --colour-text:         #1a1d27;
  --colour-text-muted:   #5a6478;
  --colour-accent:       #4a6ef0;
  --colour-accent-hover: #3a5ee0;
  --colour-danger:       #d94f5c;
  --colour-danger-hover: #c43f4c;
  --colour-success:      #3a9e6a;
}
```

The toggle button is positioned in the top-right corner via CSS:

```css
.btn-theme-toggle {
  position: fixed;
  top: var(--space-md);
  right: var(--space-md);
  z-index: 100;
  font-size: 1.1rem;
  padding: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-md);
}
```

**State variable:**

```js
let currentTheme = 'dark';  // 'dark' | 'light'
```

**Functions:**

```js
function applyTheme(theme)   // sets data-theme on <html>, updates button aria-label and icon
function toggleTheme()       // flips currentTheme, calls applyTheme, persists
function initTheme()         // reads from storage (default 'dark'), calls applyTheme, attaches click handler
```

`initTheme` is called first in `DOMContentLoaded`, before any other init, to prevent a flash of the wrong theme.

---

### Greeting Panel (extended)

**HTML changes:**

A name input row is added inside `.panel-greeting`, below the existing `#date-display`:

```html
<div class="name-input-row">
  <input
    id="name-input"
    class="text-input"
    type="text"
    placeholder="Your name…"
    aria-label="Enter your name for the greeting"
    maxlength="50"
  />
  <button id="name-save-btn" class="btn btn-secondary" type="button">Save</button>
</div>
```

**State variable:**

```js
let userName = '';  // empty string means no name set
```

**Functions (new/modified):**

```js
// Modified: now incorporates userName
function updateGreetingPanel()   // reads Date(), builds "[Greeting][, Name]", updates DOM

// New
function saveUserName(rawName)   // trims, persists, updates greeting
function initGreetingPanel()     // extended: loads userName from storage, attaches name-save-btn handler
```

**Greeting format logic:**

```js
const greeting = getGreeting(now.getHours());
const display = userName.trim() ? `${greeting}, ${userName.trim()}` : greeting;
document.getElementById('greeting-text').textContent = display;
```

The `setInterval` tick continues to call `updateGreetingPanel`, which reads the module-level `userName` variable, so the name is always included in the live clock updates.

---

### Focus Timer (extended)

**HTML changes:**

A duration input row is added inside `.panel-timer`, below the timer controls:

```html
<div class="duration-input-row">
  <input
    id="duration-input"
    class="text-input"
    type="number"
    min="1"
    max="180"
    placeholder="25"
    aria-label="Timer duration in minutes (1–180)"
  />
  <button id="duration-save-btn" class="btn btn-secondary" type="button">Set</button>
  <span id="duration-error" class="duration-error hidden" role="alert"></span>
</div>
```

**State variable:**

```js
let timerDurationMinutes = 25;  // current configured duration in minutes
```

`timerSeconds` continues to hold the live countdown value in seconds.

**Functions (new/modified):**

```js
// Modified: resets to timerDurationMinutes * 60 instead of hardcoded 1500
function resetTimer()

// New
function setTimerDuration(rawValue)  // validates 1–180, updates timerDurationMinutes,
                                     // stops + resets timer, persists, clears error
function initFocusTimer()            // extended: loads timerDurationMinutes from storage,
                                     // initialises timerSeconds = timerDurationMinutes * 60,
                                     // attaches duration-save-btn handler
```

**Validation logic:**

```js
const parsed = parseInt(rawValue, 10);
const isValid = Number.isInteger(parsed) && parsed >= 1 && parsed <= 180
             && String(parsed) === String(rawValue).trim(); // rejects "25.5"
```

If invalid, `#duration-error` is shown with the message "Please enter a whole number between 1 and 180." and the current duration is retained.

If valid while the timer is running, `stopTimer()` is called before `resetTimer()` so the countdown halts immediately.

---

### Todo List (extended)

**HTML changes:**

A sort control `<select>` is added inside `.panel-todo`, between the task input row and the `<ul>`:

```html
<div class="sort-control-row">
  <label for="sort-select" class="sort-label">Sort:</label>
  <select id="sort-select" class="sort-select" aria-label="Sort tasks">
    <option value="default">Default</option>
    <option value="name-asc">Name A → Z</option>
    <option value="name-desc">Name Z → A</option>
    <option value="incomplete-first">Incomplete first</option>
    <option value="complete-first">Complete first</option>
  </select>
</div>
```

**State variable:**

```js
let activeSortOrder = 'default';  // one of the five option values
```

**Functions (new/modified):**

```js
// Modified: applies activeSortOrder to a shallow copy before rendering
function renderTasks()

// Modified: case-insensitive duplicate check before adding
function addTask(text)

// Modified: case-insensitive duplicate check (excluding self) before saving
function confirmEditTask(id, newText)

// New
function getSortedTasks()   // returns a sorted shallow copy of tasks[]
function initTodoList()     // extended: loads activeSortOrder from storage,
                            // sets sort-select value, attaches change handler
```

**Sort logic in `getSortedTasks`:**

```js
function getSortedTasks() {
  const copy = tasks.slice();
  switch (activeSortOrder) {
    case 'name-asc':
      return copy.sort((a, b) => a.text.localeCompare(b.text));
    case 'name-desc':
      return copy.sort((a, b) => b.text.localeCompare(a.text));
    case 'incomplete-first':
      return copy.sort((a, b) => Number(a.done) - Number(b.done));
    case 'complete-first':
      return copy.sort((a, b) => Number(b.done) - Number(a.done));
    default:
      return copy; // insertion order
  }
}
```

`renderTasks` calls `getSortedTasks()` instead of iterating `tasks` directly.

**Duplicate check logic:**

```js
// In addTask:
const normalised = trimmed.toLowerCase();
const isDuplicate = tasks.some(t => t.text.toLowerCase() === normalised);
if (isDuplicate) {
  // show error, retain focus, do not mutate tasks or storage
  return;
}

// In confirmEditTask:
const normalised = trimmed.toLowerCase();
const isDuplicate = tasks.some(t => t.id !== id && t.text.toLowerCase() === normalised);
if (isDuplicate) {
  // show error, do not mutate tasks or storage
  return;
}
```

Duplicate errors are shown inline. For `addTask`, the `#task-input` receives the `input-error` CSS class and focus is retained. For `confirmEditTask`, the `.task-edit-input` receives the `input-error` class. Both errors are cleared on the next input event.

---

### Init (extended)

```js
document.addEventListener('DOMContentLoaded', function () {
  initTheme();          // first — prevents theme flash
  initGreetingPanel();
  initFocusTimer();
  initTodoList();
  initQuickLinks();     // unchanged
});
```

---

## Data Models

### Existing models (unchanged)

Task and Link object shapes are unchanged. See the base design document.

### New preference values in localStorage

| Key | Type | Valid values | Default |
|-----|------|-------------|---------|
| `dashboard_theme` | string | `'dark'`, `'light'` | `'dark'` |
| `dashboard_user_name` | string | any string (may be empty) | `''` |
| `dashboard_timer_duration` | string (integer) | `'1'`–`'180'` | `'25'` |
| `dashboard_sort_order` | string | `'default'`, `'name-asc'`, `'name-desc'`, `'incomplete-first'`, `'complete-first'` | `'default'` |

All four are stored as plain strings via `localStorage.setItem`. `storageReadValue` returns the stored string or the default if the key is absent. Malformed values (e.g. a stored timer duration of `'abc'`) are caught at the point of use and fall back to the default.

**Fallback logic for timer duration on load:**

```js
const raw = storageReadValue(TIMER_DURATION_KEY, '25');
const parsed = parseInt(raw, 10);
timerDurationMinutes = (Number.isInteger(parsed) && parsed >= 1 && parsed <= 180)
  ? parsed
  : 25;
```

**Fallback logic for sort order on load:**

```js
const VALID_SORT_ORDERS = ['default', 'name-asc', 'name-desc', 'incomplete-first', 'complete-first'];
const stored = storageReadValue(SORT_ORDER_KEY, 'default');
activeSortOrder = VALID_SORT_ORDERS.includes(stored) ? stored : 'default';
```

**Fallback logic for theme on load:**

```js
const stored = storageReadValue(THEME_KEY, 'dark');
currentTheme = (stored === 'light') ? 'light' : 'dark';
```


---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

This feature is well-suited to property-based testing. The five enhancements introduce pure functions (`getSortedTasks`, `applyTheme`, greeting format logic, duplicate detection, duration validation) and storage round-trips — all of which have clear input/output behaviour and universal properties that hold across a wide input space.

### Property 1: Theme toggle is its own inverse

*For any* valid theme value (`'dark'` or `'light'`), calling `toggleTheme()` twice in succession SHALL return `currentTheme` to its original value (the toggle is its own inverse).

**Validates: Requirements 1.2**

---

### Property 2: Theme application updates the DOM attribute

*For any* valid theme value (`'dark'` or `'light'`), calling `applyTheme(theme)` SHALL result in `document.documentElement.dataset.theme === theme`.

**Validates: Requirements 1.3**

---

### Property 3: Theme toggle persists the new theme to storage

*For any* starting theme, after calling `toggleTheme()`, `storageReadValue(THEME_KEY, 'dark')` SHALL return the opposite theme value.

**Validates: Requirements 1.5**

---

### Property 4: Greeting format includes name for any valid name and hour

*For any* non-empty, non-whitespace name string and any integer hour in the range 0–23, the greeting display text SHALL equal `getGreeting(hour) + ', ' + name.trim()`.

**Validates: Requirements 2.2, 2.7**

---

### Property 5: Whitespace-only name produces a bare greeting

*For any* string composed entirely of whitespace characters (including the empty string), after calling `saveUserName(whitespace)`, the greeting display text SHALL equal `getGreeting(hour)` with no comma or name suffix.

**Validates: Requirements 2.3**

---

### Property 6: Valid duration sets timer seconds correctly

*For any* integer `n` in the range 1–180 inclusive, after calling `setTimerDuration(n)`, `timerSeconds` SHALL equal `n * 60` and the timer display SHALL show `n` minutes and `00` seconds.

**Validates: Requirements 3.2**

---

### Property 7: Invalid duration is rejected and current duration is preserved

*For any* value that is not a whole number, is less than 1, or is greater than 180, calling `setTimerDuration(invalid)` SHALL leave `timerDurationMinutes` unchanged, SHALL NOT write to storage, and SHALL make the `#duration-error` element visible.

**Validates: Requirements 3.3**

---

### Property 8: Reset restores the configured duration

*For any* configured `timerDurationMinutes` value in the range 1–180, calling `resetTimer()` SHALL set `timerSeconds` to `timerDurationMinutes * 60`, regardless of how many seconds have elapsed since the last reset.

**Validates: Requirements 3.8**

---

### Property 9: Duplicate task add is rejected

*For any* non-empty tasks array and any task description text that, after trimming and lowercasing, matches the `text` property of any existing task (case-insensitively), calling `addTask(text)` SHALL leave the `tasks` array unchanged and SHALL NOT write to storage.

**Validates: Requirements 4.1, 4.3**

---

### Property 10: Duplicate task edit is rejected

*For any* tasks array containing at least two tasks, and any edit where the new text (after trimming and lowercasing) matches the `text` of a *different* task in the array, calling `confirmEditTask(id, newText)` SHALL leave the edited task's `text` property unchanged and SHALL NOT write to storage.

**Validates: Requirements 4.4, 4.5**

---

### Property 11: Sort produces the correct order for any tasks array

*For any* non-empty tasks array and any valid sort order key, `getSortedTasks()` SHALL return a new array containing all the same tasks in the order defined by that sort key:
- `'name-asc'`: ascending lexicographic order by `text`
- `'name-desc'`: descending lexicographic order by `text`
- `'incomplete-first'`: all tasks with `done === false` before all tasks with `done === true`
- `'complete-first'`: all tasks with `done === true` before all tasks with `done === false`
- `'default'`: same order as the source array

**Validates: Requirements 5.2, 5.6, 5.7**

---

### Property 12: Sort does not mutate the source tasks array

*For any* tasks array and any sort order, calling `getSortedTasks()` SHALL NOT modify the original `tasks` array — the source array SHALL remain in its original insertion order after the call.

**Validates: Requirements 5.8**

---

### Property 13: Sort order persists to storage

*For any* valid sort order string, after setting `activeSortOrder` to that value and persisting it, `storageReadValue(SORT_ORDER_KEY, 'default')` SHALL return that same sort order string.

**Validates: Requirements 5.3**

---

### Property 14: Scalar preference storage round-trip

*For any* valid preference value (theme string, user name string, timer duration string, sort order string), calling `storageWriteValue(key, value)` followed by `storageReadValue(key, defaultValue)` SHALL return a string equal to the original value.

**Validates: Requirements 6.5, 6.6, 6.7**

---

### Property 15: Malformed storage values fall back to defaults without throwing

*For any* string that is not a recognised value for a given preference key (e.g. `'banana'` stored under `THEME_KEY`), the fallback logic in each `init` function SHALL return the default value for that preference and SHALL NOT throw an unhandled error.

**Validates: Requirements 6.8**

---

## Error Handling

### Theme fallback

`initTheme` reads the stored theme and validates it against the two known values. Any unrecognised value (including absent key) falls back to `'dark'`. No error is thrown.

### User name — empty/whitespace

`saveUserName` trims the input. If the result is empty, `userName` is set to `''` and the greeting renders without a name suffix. The empty string is persisted so the absence of a name is explicit.

### Timer duration — invalid input

`setTimerDuration` validates with `parseInt` and a range check. If invalid, `#duration-error` is shown with a descriptive message, the current duration is retained, and nothing is written to storage. The error element is hidden on the next valid submission.

### Timer duration — malformed storage value

On load, if the stored duration string cannot be parsed as an integer in [1, 180], `timerDurationMinutes` falls back to `25`. This is handled inline in `initFocusTimer` without a separate helper.

### Sort order — unrecognised storage value

On load, the stored sort order is validated against the `VALID_SORT_ORDERS` array. Any unrecognised value falls back to `'default'`.

### Duplicate task errors

Duplicate errors are shown inline using the `input-error` CSS class on the relevant input element. The error is cleared on the next `input` event on that field. No alert or modal is used.

### Existing error handling (unchanged)

`storageRead` continues to catch `JSON.parse` errors and return `[]`. `storageReadValue` returns the `defaultValue` parameter when the key is absent (no try/catch needed since `localStorage.getItem` returns `null` for absent keys, not an exception).

---

## Testing Strategy

No test framework is configured for this project. Correctness is validated through two complementary approaches.

### Manual browser testing

Each enhancement is exercised manually in Chrome, Firefox, Edge, and Safari:

- Toggle the theme; verify all panels update immediately; reload and verify the theme persists.
- Enter a name; verify the greeting updates; reload and verify the name persists; clear the name and verify the greeting reverts.
- Set a custom timer duration; verify the display updates; start the timer; set a new duration and verify the timer stops and resets; reload and verify the duration persists.
- Attempt to add a duplicate task (exact match, different case, leading/trailing spaces); verify rejection and error indication.
- Edit a task to match another task; verify rejection.
- Select each sort order; verify the list re-renders correctly; reload and verify the sort order persists.
- Open DevTools → Application → Local Storage and verify all four new keys are present with correct values.

### Property-based testing

If a test framework (e.g., Vitest + fast-check) is introduced, each correctness property maps directly to a property-based test with a minimum of 100 iterations. Each test is tagged with a comment referencing the design property:

```
// Feature: dashboard-enhancements, Property N: <property text>
```

| Property | Pattern | Target function(s) |
|----------|---------|-------------------|
| 1 — Theme toggle inverse | Idempotence | `toggleTheme` |
| 2 — Theme DOM attribute | Invariant | `applyTheme` |
| 3 — Theme persists | Round-trip | `toggleTheme` / `storageReadValue` |
| 4 — Greeting with name | Invariant | `updateGreetingPanel` / `getGreeting` |
| 5 — Whitespace name | Error condition | `saveUserName` |
| 6 — Valid duration sets seconds | Invariant | `setTimerDuration` |
| 7 — Invalid duration rejected | Error condition | `setTimerDuration` |
| 8 — Reset uses configured duration | Invariant | `resetTimer` |
| 9 — Duplicate add rejected | Error condition | `addTask` |
| 10 — Duplicate edit rejected | Error condition | `confirmEditTask` |
| 11 — Sort produces correct order | Invariant | `getSortedTasks` |
| 12 — Sort does not mutate source | Invariant | `getSortedTasks` |
| 13 — Sort order persists | Round-trip | `storageWriteValue` / `storageReadValue` |
| 14 — Scalar storage round-trip | Round-trip | `storageWriteValue` / `storageReadValue` |
| 15 — Malformed storage fallback | Error condition | `initTheme` / `initFocusTimer` / `initTodoList` |

**Unit tests** should cover:
- Specific examples for each sort order with a concrete task list
- The greeting boundary table (all 24 hours)
- Timer display format for boundary values (0, 1, 59, 60, 1800, 10800)
- Duplicate detection with exact match, case variants, and leading/trailing spaces
- Duration validation boundary values (0, 1, 180, 181, non-integer strings)
