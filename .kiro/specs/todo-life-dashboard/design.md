# Design Document — Todo Life Dashboard

## Overview

The Todo Life Dashboard is a single-page, client-side web application with zero dependencies. It runs entirely in the browser — no server, no build step, no package manager. All state is persisted in `localStorage` as JSON strings.

The application is composed of four independent panels rendered on one HTML page:

- **Greeting Panel** — live clock, date, and time-of-day greeting updated every second
- **Focus Timer** — 25-minute Pomodoro countdown with start, stop, and reset
- **Todo List** — full task CRUD (add, edit, toggle, delete) persisted across sessions
- **Quick Links** — user-defined URL shortcuts persisted across sessions

The entire codebase lives in three files: `index.html`, `css/styles.css`, and `js/app.js`.

---

## Architecture

The application follows a simple **event-driven, module-per-panel** architecture within a single JavaScript file. There is no framework, no virtual DOM, and no module bundler. Each panel owns its own state and DOM manipulation logic. Shared concerns (storage read/write) are extracted into a small set of helper functions at the top of `app.js`.

```
┌─────────────────────────────────────────────────────────┐
│                        index.html                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Greeting     │  │ Focus Timer  │  │  Todo List   │  │
│  │ Panel        │  │              │  │              │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│  ┌──────────────┐                                       │
│  │ Quick Links  │                                       │
│  └──────────────┘                                       │
└─────────────────────────────────────────────────────────┘
         │                                    │
         ▼                                    ▼
  css/styles.css                         js/app.js
                                              │
                              ┌───────────────┼───────────────┐
                              ▼               ▼               ▼
                        Storage          setInterval      DOM events
                        helpers          (clock, timer)   (click, submit)
```

**Data flow:**
1. On `DOMContentLoaded`, each panel's `init` function is called.
2. Panels that need persisted data read from `localStorage` via storage helpers and render their initial state.
3. User interactions trigger event handlers that mutate in-memory state, re-render the relevant panel, and write back to `localStorage`.
4. The clock and timer use `setInterval` to drive periodic updates.

**Key design decisions:**

- **No global mutable state object** — each panel section manages its own local variables (e.g., `timerInterval`, `tasks`, `links`). This keeps concerns isolated without needing a framework.
- **Full re-render on mutation** — when tasks or links change, the entire list is re-rendered from the in-memory array. This is simple and correct for the expected data sizes (tens of items, not thousands).
- **Storage write-through** — every mutation immediately serialises the updated array to `localStorage`. There is no deferred flush or dirty flag.

---

## Components and Interfaces

### Storage Helpers

Located at the top of `app.js`. All other sections use these exclusively — no panel calls `localStorage` directly.

```js
// Read a JSON-serialised array from localStorage.
// Returns the parsed array, or [] if the key is absent or the value is malformed.
function storageRead(key)  // → Array

// Serialise an array to JSON and write it to localStorage under key.
function storageWrite(key, array)  // → void
```

Constants for storage keys:

```js
const TASKS_KEY = 'dashboard_tasks';
const LINKS_KEY = 'dashboard_links';
```

---

### Greeting Panel

Reads the system clock every second via `setInterval` and updates three DOM elements.

**HTML elements (by id):**

| id | Purpose |
|----|---------|
| `greeting-text` | "Good Morning" / "Good Afternoon" / "Good Evening" / "Good Night" |
| `clock-display` | Current time, e.g. `14:35:07` |
| `date-display` | Current date, e.g. `Wednesday, 14 May 2025` |

**Functions:**

```js
function getGreeting(hour)        // hour: 0–23 → string greeting
function formatTime(date)         // Date → "HH:MM:SS"
function formatDate(date)         // Date → "Weekday, DD Month YYYY"
function updateGreetingPanel()    // reads Date(), updates DOM
function initGreetingPanel()      // starts setInterval(updateGreetingPanel, 1000)
```

**Greeting boundary table:**

| Hour range | Greeting |
|------------|----------|
| 05 – 11 | Good Morning |
| 12 – 17 | Good Afternoon |
| 18 – 20 | Good Evening |
| 21 – 04 | Good Night |

---

### Focus Timer

Manages a single countdown interval. State is held in module-level variables local to the Focus Timer section.

**HTML elements (by id):**

| id | Purpose |
|----|---------|
| `timer-display` | Remaining time in `MM:SS` format |
| `timer-start` | Start button |
| `timer-stop` | Stop (pause) button |
| `timer-reset` | Reset button |
| `timer-complete-msg` | Hidden message shown when countdown reaches 00:00 |

**State variables:**

```js
let timerInterval = null;   // null when stopped, interval ID when running
let timerSeconds = 1500;    // remaining seconds; 1500 = 25:00
```

**Functions:**

```js
function formatTimerDisplay(seconds)  // number → "MM:SS"
function renderTimer()                // updates #timer-display from timerSeconds
function startTimer()                 // starts interval if not already running
function stopTimer()                  // clears interval, retains timerSeconds
function resetTimer()                 // clears interval, sets timerSeconds = 1500
function onTimerTick()                // decrements timerSeconds; stops at 0
function initFocusTimer()             // attaches click handlers, calls renderTimer()
```

**State machine:**

```
         ┌──────────────────────────────────────────┐
         │                                          │
    [IDLE / STOPPED]  ──start──►  [RUNNING]  ──stop──►  [PAUSED]
         ▲                            │                     │
         │                            │ reaches 0           │ start
         └──────────reset─────────────┘                     │
         ◄──────────reset─────────────────────────────────┘
```

- Start while already running: no-op.
- Reset from any state: returns to IDLE with 25:00.

---

### Todo List

Manages an in-memory array of task objects. Persists to `localStorage` on every mutation.

**HTML elements (by id / class):**

| Selector | Purpose |
|----------|---------|
| `#task-input` | Text input for new task description |
| `#task-add-btn` | Submit button for new task |
| `#task-list` | `<ul>` container for rendered task items |
| `.task-item` | `<li>` for each task |
| `.task-checkbox` | Completion toggle |
| `.task-text` | Task description span |
| `.task-edit-btn` | Edit control |
| `.task-delete-btn` | Delete control |
| `.task-edit-input` | Inline edit `<input>` (shown during edit mode) |
| `.task-save-btn` | Confirm edit |

**Task object shape:**

```js
{
  id: string,        // crypto.randomUUID() or Date.now().toString()
  text: string,      // non-empty description
  done: boolean      // completion state
}
```

**Functions:**

```js
function loadTasks()              // reads from storage → tasks[]
function saveTasks()              // writes tasks[] to storage
function renderTasks()            // clears #task-list, re-renders all tasks
function addTask(text)            // validates, creates task, saves, renders
function deleteTask(id)           // removes by id, saves, renders
function toggleTask(id)           // flips done, saves, renders
function startEditTask(id)        // switches task item to edit mode
function confirmEditTask(id, newText) // validates, updates text, saves, renders
function initTodoList()           // loads tasks, renders, attaches event listeners
```

**Edit mode:** When a task enters edit mode, its `<li>` swaps the display span for an `<input>` pre-filled with the current text. Confirming with a non-empty value saves; confirming with empty/whitespace restores the previous text.

---

### Quick Links

Manages an in-memory array of link objects. Persists to `localStorage` on every mutation.

**HTML elements (by id / class):**

| Selector | Purpose |
|----------|---------|
| `#link-label-input` | Text input for link label |
| `#link-url-input` | Text input for link URL |
| `#link-add-btn` | Submit button for new link |
| `#link-list` | Container for rendered link buttons |
| `.link-btn` | Anchor/button that opens the URL |
| `.link-delete-btn` | Delete control for each link |

**Link object shape:**

```js
{
  id: string,    // crypto.randomUUID() or Date.now().toString()
  label: string, // non-empty display label
  url: string    // non-empty URL string
}
```

**Functions:**

```js
function loadLinks()              // reads from storage → links[]
function saveLinks()              // writes links[] to storage
function renderLinks()            // clears #link-list, re-renders all links
function addLink(label, url)      // validates both fields, creates link, saves, renders
function deleteLink(id)           // removes by id, saves, renders
function initQuickLinks()         // loads links, renders, attaches event listeners
```

**URL handling:** Links are rendered as `<a target="_blank" rel="noopener noreferrer">` elements. No URL validation beyond non-empty is required; the browser handles navigation.

---

### Init

```js
document.addEventListener('DOMContentLoaded', () => {
  initGreetingPanel();
  initFocusTimer();
  initTodoList();
  initQuickLinks();
});
```

---

## Data Models

### Task

```js
/**
 * @typedef {Object} Task
 * @property {string}  id   - Unique identifier (UUID or timestamp string)
 * @property {string}  text - Non-empty task description
 * @property {boolean} done - true = completed, false = pending
 */
```

Stored as a JSON array under `localStorage['dashboard_tasks']`:

```json
[
  { "id": "1715689200000", "text": "Write design doc", "done": false },
  { "id": "1715689260000", "text": "Review requirements", "done": true }
]
```

### Link

```js
/**
 * @typedef {Object} Link
 * @property {string} id    - Unique identifier
 * @property {string} label - Non-empty display label
 * @property {string} url   - Non-empty URL string
 */
```

Stored as a JSON array under `localStorage['dashboard_links']`:

```json
[
  { "id": "1715689300000", "label": "GitHub", "url": "https://github.com" }
]
```

### Storage contract

Both collections are serialised with `JSON.stringify` and deserialised with `JSON.parse`. The storage helpers guarantee that a missing key or a parse error returns `[]` rather than throwing.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Task collection storage round-trip

*For any* valid array of task objects, serialising it to `localStorage` with `storageWrite` and then reading it back with `storageRead` SHALL produce an array that is deeply equal to the original.

**Validates: Requirements 5.3, 5.4, 5.5**

---

### Property 2: Link collection storage round-trip

*For any* valid array of link objects, serialising it to `localStorage` with `storageWrite` and then reading it back with `storageRead` SHALL produce an array that is deeply equal to the original.

**Validates: Requirements 5.3, 5.4, 5.6**

---

### Property 3: Greeting boundary correctness

*For any* integer hour in the range 0–23, `getGreeting(hour)` SHALL return exactly one of the four defined greeting strings, and the returned string SHALL match the boundary rules (05–11 → "Good Morning", 12–17 → "Good Afternoon", 18–20 → "Good Evening", 21–04 → "Good Night").

**Validates: Requirements 1.3, 1.4, 1.5, 1.6**

---

### Property 4: Timer display format invariant

*For any* integer number of seconds in the range 0–1500, `formatTimerDisplay(seconds)` SHALL return a string matching the pattern `MM:SS` where MM is zero-padded minutes and SS is zero-padded seconds, and the total seconds encoded SHALL equal the input.

**Validates: Requirements 2.7**

---

### Property 5: Whitespace task rejection

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), `addTask` SHALL reject the submission and the task array SHALL remain unchanged.

**Validates: Requirements 3.3**

---

### Property 6: Task addition persistence

*For any* valid (non-empty, non-whitespace) task description, after calling `addTask(text)`, the in-memory tasks array SHALL contain a task with that text, and `storageRead(TASKS_KEY)` SHALL return an array containing a task whose `text` property equals the submitted description.

**Validates: Requirements 3.2, 3.10**

---

### Property 7: Task toggle idempotence pair

*For any* task in the list, calling `toggleTask(id)` twice in succession SHALL return the task to its original `done` state (toggle is its own inverse).

**Validates: Requirements 3.7**

---

### Property 8: Task deletion removes task

*For any* tasks array and any task `id` present in that array, after calling `deleteTask(id)`, the tasks array SHALL NOT contain any task with that `id`.

**Validates: Requirements 3.9**

---

### Property 9: Edit saves new text

*For any* task and any non-empty, non-whitespace string `newText`, after calling `confirmEditTask(id, newText)`, the task's `text` property SHALL equal `newText`.

**Validates: Requirements 3.5**

---

### Property 10: Edit rejects whitespace

*For any* task and any string composed entirely of whitespace, calling `confirmEditTask(id, whitespace)` SHALL leave the task's `text` property unchanged and SHALL NOT write to storage.

**Validates: Requirements 3.6**

---

### Property 11: Whitespace link rejection

*For any* combination of inputs where the label or the URL (or both) is empty or whitespace-only, `addLink` SHALL reject the submission and the link array SHALL remain unchanged.

**Validates: Requirements 4.3**

---

### Property 12: Link addition persistence

*For any* valid link (non-empty label and non-empty URL), after calling `addLink(label, url)`, the in-memory links array SHALL contain a link with those values, and `storageRead(LINKS_KEY)` SHALL return an array containing a link whose `label` and `url` properties equal the submitted values.

**Validates: Requirements 4.2, 4.6**

---

### Property 13: Link deletion removes link

*For any* links array and any link `id` present in that array, after calling `deleteLink(id)`, the links array SHALL NOT contain any link with that `id`.

**Validates: Requirements 4.5**

---

## Error Handling

### Malformed localStorage data

`storageRead` wraps `JSON.parse` in a `try/catch`. If the stored value is absent, `null`, or not valid JSON, the function returns `[]`. This satisfies Requirements 3.12, 4.8, and 5.7 — the app always starts cleanly even with corrupted storage.

```js
function storageRead(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
```

### Empty / whitespace input validation

Both `addTask` and `addLink` trim their inputs before checking for emptiness. Rejection is silent from the user's perspective (focus is retained on the offending field); no alert or modal is shown.

### Edit confirmation with empty text

`confirmEditTask` trims the new text. If empty or whitespace-only, it discards the edit and restores the original text, then exits edit mode. The task array is not mutated and storage is not written.

### Timer duplicate start

`startTimer` checks whether `timerInterval` is already non-null before calling `setInterval`. If it is, the call is a no-op. This prevents multiple concurrent intervals from accumulating.

### Timer reaching zero

`onTimerTick` checks `timerSeconds <= 0` before decrementing. When zero is reached, `clearInterval` is called, `timerSeconds` is set to `0`, the display is updated to `00:00`, and the `#timer-complete-msg` element is made visible.

---

## Testing Strategy

No test framework is configured for this project. Correctness is validated through two complementary approaches:

### Manual browser testing

Each panel is exercised manually in Chrome, Firefox, Edge, and Safari:

- Open `index.html` via `file://` and verify all four panels render without errors.
- Verify the clock ticks every second and the greeting updates at hour boundaries.
- Exercise the timer through start → stop → resume → reset and start → run to zero flows.
- Add, edit, toggle, and delete tasks; reload the page and confirm persistence.
- Add and delete quick links; reload and confirm persistence.
- Open DevTools → Application → Local Storage and inspect the stored JSON directly.

### Property-based testing (manual verification of properties)

Because the project has no test runner, the correctness properties defined above serve as a precise specification for manual verification and as a guide for future automated testing if a test framework is added.

The properties most amenable to future automation are:

| Property | Pattern | Target function |
|----------|---------|----------------|
| 1 — Task round-trip | Round-trip | `storageWrite` / `storageRead` |
| 2 — Link round-trip | Round-trip | `storageWrite` / `storageRead` |
| 3 — Greeting boundary | Invariant | `getGreeting` |
| 4 — Timer display format | Invariant | `formatTimerDisplay` |
| 5 — Whitespace task rejection | Error condition | `addTask` |
| 6 — Task addition persistence | Round-trip | `addTask` / `storageRead` |
| 7 — Toggle idempotence pair | Idempotence | `toggleTask` |
| 8 — Task deletion removes task | Metamorphic | `deleteTask` |
| 9 — Edit saves new text | Invariant | `confirmEditTask` |
| 10 — Edit rejects whitespace | Error condition | `confirmEditTask` |
| 11 — Whitespace link rejection | Error condition | `addLink` |
| 12 — Link addition persistence | Round-trip | `addLink` / `storageRead` |
| 13 — Link deletion removes link | Metamorphic | `deleteLink` |

If a test framework (e.g., Vitest or fast-check) is introduced later, each property maps directly to a property-based test with a minimum of 100 iterations, tagged:

```
Feature: todo-life-dashboard, Property N: <property text>
```
