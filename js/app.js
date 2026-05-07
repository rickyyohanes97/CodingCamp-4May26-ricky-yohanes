/**
 * app.js — Todo Life Dashboard
 *
 * All application behaviour for the Todo Life Dashboard lives in this single file.
 * Organised by panel/concern in the following order:
 *   1. Storage helpers
 *   2. Theme
 *   3. Greeting Panel
 *   4. Focus Timer
 *   5. Todo List
 *   6. Quick Links
 *   7. Init
 */

// =============================================================================
// 1. STORAGE HELPERS
// =============================================================================

/** Storage key for the task collection. */
const TASKS_KEY = 'dashboard_tasks';

/** Storage key for the quick-links collection. */
const LINKS_KEY = 'dashboard_links';

/**
 * Read a JSON-serialised array from localStorage.
 * Returns the parsed array, or [] if the key is absent or the value is malformed.
 *
 * @param {string} key - The localStorage key to read from.
 * @returns {Array} The parsed array, or an empty array on missing key or parse error.
 */
function storageRead(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Serialise an array to JSON and write it to localStorage under the given key.
 *
 * @param {string} key   - The localStorage key to write to.
 * @param {Array}  array - The array to serialise and store.
 * @returns {void}
 */
function storageWrite(key, array) {
  localStorage.setItem(key, JSON.stringify(array));
}

/** Storage key for the active colour theme ('dark' | 'light'). */
const THEME_KEY = 'dashboard_theme';

/** Storage key for the user's display name (any string, may be empty). */
const USER_NAME_KEY = 'dashboard_user_name';

/** Storage key for the focus timer duration in minutes (integer string, '1'–'180'). */
const TIMER_DURATION_KEY = 'dashboard_timer_duration';

/** Storage key for the active task sort order. */
const SORT_ORDER_KEY = 'dashboard_sort_order';

/**
 * Read a scalar string value from localStorage.
 * Returns the stored string, or `defaultValue` if the key is absent.
 *
 * @param {string} key          - The localStorage key to read.
 * @param {string} defaultValue - Fallback value when the key is absent.
 * @returns {string}
 */
function storageReadValue(key, defaultValue) {
  const raw = localStorage.getItem(key);
  return raw !== null ? raw : defaultValue;
}

/**
 * Write a scalar string value to localStorage.
 *
 * @param {string} key   - The localStorage key to write.
 * @param {string} value - The value to store.
 * @returns {void}
 */
function storageWriteValue(key, value) {
  localStorage.setItem(key, value);
}

// =============================================================================
// 2. THEME
// =============================================================================

/** Currently active theme. One of 'dark' | 'light'. */
let currentTheme = 'dark';

/**
 * Apply the given theme by setting the data-theme attribute on <html> and
 * updating the #theme-toggle button's aria-label and icon.
 *
 * @param {string} theme - 'dark' or 'light'
 * @returns {void}
 */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const btn = document.getElementById('theme-toggle');
  if (theme === 'dark') {
    btn.setAttribute('aria-label', 'Switch to light mode');
    btn.textContent = '☀️';
  } else {
    btn.setAttribute('aria-label', 'Switch to dark mode');
    btn.textContent = '🌙';
  }
}

/**
 * Toggle the active theme between 'dark' and 'light'.
 * Persists the new value to localStorage.
 *
 * @returns {void}
 */
function toggleTheme() {
  currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
  applyTheme(currentTheme);
  storageWriteValue(THEME_KEY, currentTheme);
}

/**
 * Initialise the theme.
 * Reads the stored theme (defaulting to 'dark'), validates it, applies it,
 * and attaches the click handler to #theme-toggle.
 * Must be called first in DOMContentLoaded to prevent a flash of the wrong theme.
 *
 * @returns {void}
 */
function initTheme() {
  const stored = storageReadValue(THEME_KEY, 'dark');
  currentTheme = stored === 'light' ? 'light' : 'dark';
  applyTheme(currentTheme);
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
}

// =============================================================================
// 3. GREETING PANEL
// =============================================================================

/** The user's display name. Empty string means no name is set. */
let userName = '';

/**
 * Return a time-of-day greeting string for the given hour (0–23).
 *
 * Boundary table:
 *   05–11 → "Good Morning"
 *   12–17 → "Good Afternoon"
 *   18–20 → "Good Evening"
 *   21–04 → "Good Night"
 *
 * @param {number} hour - Integer hour in the range 0–23.
 * @returns {string} One of the four greeting strings.
 */
function getGreeting(hour) {
  if (hour >= 5 && hour <= 11) return 'Good Morning';
  if (hour >= 12 && hour <= 17) return 'Good Afternoon';
  if (hour >= 18 && hour <= 20) return 'Good Evening';
  return 'Good Night'; // 21–23 and 00–04
}

/**
 * Format a Date object as a zero-padded "HH:MM:SS" string.
 *
 * @param {Date} date - The date/time to format.
 * @returns {string} Time string in "HH:MM:SS" format.
 */
function formatTime(date) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

/**
 * Format a Date object as "Weekday, DD Month YYYY".
 * Example: "Wednesday, 14 May 2025"
 *
 * @param {Date} date - The date to format.
 * @returns {string} Date string in "Weekday, DD Month YYYY" format.
 */
function formatDate(date) {
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];
  const weekday = weekdays[date.getDay()];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
}

/**
 * Read the current time and update the three Greeting Panel DOM elements:
 *   #greeting-text  — time-of-day greeting, optionally personalised with userName
 *   #clock-display  — current time as HH:MM:SS
 *   #date-display   — current date as "Weekday, DD Month YYYY"
 *
 * @returns {void}
 */
function updateGreetingPanel() {
  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const display = userName.trim() ? `${greeting}, ${userName.trim()}` : greeting;
  document.getElementById('greeting-text').textContent = display;
  document.getElementById('clock-display').textContent = formatTime(now);
  document.getElementById('date-display').textContent = formatDate(now);
}

/**
 * Trim the raw name input, update the userName state variable, persist it to
 * localStorage, and refresh the greeting display.
 *
 * @param {string} rawName - The raw string from the name input field.
 * @returns {void}
 */
function saveUserName(rawName) {
  userName = rawName.trim();
  storageWriteValue(USER_NAME_KEY, userName);
  updateGreetingPanel();
}

/**
 * Initialise the Greeting Panel.
 * Loads the persisted user name from storage, performs an immediate update,
 * schedules a 1-second interval to keep the clock and greeting in sync with
 * the system clock, and attaches a click handler to #name-save-btn.
 *
 * @returns {void}
 */
function initGreetingPanel() {
  userName = storageReadValue(USER_NAME_KEY, '');
  updateGreetingPanel();
  setInterval(updateGreetingPanel, 1000);
  document.getElementById('name-save-btn').addEventListener('click', function () {
    saveUserName(document.getElementById('name-input').value);
  });
}

// =============================================================================
// 4. FOCUS TIMER
// =============================================================================

/** Interval ID returned by setInterval; null when the timer is not running. */
let timerInterval = null;

/** Configured timer duration in minutes. Defaults to 25. */
let timerDurationMinutes = 25;

/** Remaining seconds on the countdown; initialised from timerDurationMinutes. */
let timerSeconds = timerDurationMinutes * 60;

/**
 * Convert a total number of seconds to a zero-padded "MM:SS" string.
 *
 * @param {number} seconds - Total seconds in the range 0–1500.
 * @returns {string} Time string in "MM:SS" format.
 */
function formatTimerDisplay(seconds) {
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

/**
 * Update the #timer-display element to reflect the current timerSeconds value.
 *
 * @returns {void}
 */
function renderTimer() {
  document.getElementById('timer-display').textContent = formatTimerDisplay(timerSeconds);
}

/**
 * Called on each interval tick.
 * Decrements timerSeconds by 1. When the countdown reaches 0, clears the
 * interval, sets timerSeconds to 0, updates the display, and reveals the
 * #timer-complete-msg element.
 *
 * @returns {void}
 */
function onTimerTick() {
  timerSeconds -= 1;
  if (timerSeconds <= 0) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = 0;
    renderTimer();
    document.getElementById('timer-complete-msg').classList.add('visible');
  } else {
    renderTimer();
  }
}

/**
 * Start the countdown.
 * No-op if the timer is already running (timerInterval is non-null).
 *
 * @returns {void}
 */
function startTimer() {
  if (timerInterval !== null) return;
  timerInterval = setInterval(onTimerTick, 1000);
}

/**
 * Pause the countdown.
 * Clears the interval and sets timerInterval to null, retaining the current
 * timerSeconds value so the countdown can be resumed.
 *
 * @returns {void}
 */
function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

/**
 * Reset the countdown to the currently configured duration.
 * Stops any active countdown, restores timerSeconds to timerDurationMinutes * 60,
 * hides the completion message, and re-renders the display.
 *
 * @returns {void}
 */
function resetTimer() {
  stopTimer();
  timerSeconds = timerDurationMinutes * 60;
  document.getElementById('timer-complete-msg').classList.remove('visible');
  renderTimer();
}

/**
 * Validate and apply a new timer duration.
 * Accepts whole-number values in the range 1–180 (inclusive).
 * On valid input: updates timerDurationMinutes, stops and resets the timer,
 * persists the new value to storage, and hides the error message.
 * On invalid input: shows #duration-error with a descriptive message and
 * leaves timerDurationMinutes unchanged.
 *
 * @param {string|number} rawValue - The raw value from the duration input field.
 * @returns {void}
 */
function setTimerDuration(rawValue) {
  const errorEl = document.getElementById('duration-error');
  const trimmed = String(rawValue).trim();
  const parsed = parseInt(trimmed, 10);
  const isValid = Number.isInteger(parsed)
    && parsed >= 1
    && parsed <= 180
    && String(parsed) === trimmed; // rejects decimals like "25.5"

  if (!isValid) {
    errorEl.textContent = 'Please enter a whole number between 1 and 180.';
    errorEl.classList.remove('hidden');
    return;
  }

  timerDurationMinutes = parsed;
  stopTimer();
  resetTimer();
  storageWriteValue(TIMER_DURATION_KEY, String(timerDurationMinutes));
  errorEl.classList.add('hidden');
  errorEl.textContent = '';
}

/**
 * Initialise the Focus Timer panel.
 * Loads the persisted timer duration from storage (falling back to 25 for
 * absent or malformed values), initialises timerSeconds accordingly, attaches
 * click handlers to the three control buttons and the duration save button,
 * and renders the initial display.
 *
 * @returns {void}
 */
function initFocusTimer() {
  // Load persisted duration with fallback
  const raw = storageReadValue(TIMER_DURATION_KEY, '25');
  const parsed = parseInt(raw, 10);
  timerDurationMinutes = (Number.isInteger(parsed) && parsed >= 1 && parsed <= 180)
    ? parsed
    : 25;
  timerSeconds = timerDurationMinutes * 60;

  document.getElementById('timer-start').addEventListener('click', startTimer);
  document.getElementById('timer-stop').addEventListener('click', stopTimer);
  document.getElementById('timer-reset').addEventListener('click', resetTimer);
  document.getElementById('duration-save-btn').addEventListener('click', function () {
    setTimerDuration(document.getElementById('duration-input').value);
  });

  renderTimer();
}

// =============================================================================
// 5. TODO LIST
// =============================================================================

/**
 * In-memory task collection.
 * Each task: { id: string, text: string, done: boolean }
 *
 * @type {Array<{id: string, text: string, done: boolean}>}
 */
let tasks = [];

/** Active sort order for the task list. One of the VALID_SORT_ORDERS values. */
let activeSortOrder = 'default';

/**
 * Load the task collection from localStorage into the in-memory tasks array.
 *
 * @returns {void}
 */
function loadTasks() {
  tasks = storageRead(TASKS_KEY);
}

/**
 * Persist the current in-memory tasks array to localStorage.
 *
 * @returns {void}
 */
function saveTasks() {
  storageWrite(TASKS_KEY, tasks);
}

/**
 * Return a shallow copy of the tasks array sorted according to activeSortOrder.
 * The original tasks array is never modified.
 *
 * Sort orders:
 *   'name-asc'        — ascending lexicographic order by text
 *   'name-desc'       — descending lexicographic order by text
 *   'incomplete-first' — incomplete tasks (done === false) before complete
 *   'complete-first'  — complete tasks (done === true) before incomplete
 *   'default'         — insertion order (no sort applied)
 *
 * @returns {Array<{id: string, text: string, done: boolean}>}
 */
function getSortedTasks() {
  const copy = tasks.slice();
  switch (activeSortOrder) {
    case 'name-asc':
      return copy.sort(function (a, b) { return a.text.localeCompare(b.text); });
    case 'name-desc':
      return copy.sort(function (a, b) { return b.text.localeCompare(a.text); });
    case 'incomplete-first':
      return copy.sort(function (a, b) { return Number(a.done) - Number(b.done); });
    case 'complete-first':
      return copy.sort(function (a, b) { return Number(b.done) - Number(a.done); });
    default:
      return copy; // insertion order
  }
}

/**
 * Clear and re-render the entire #task-list from the in-memory tasks array.
 * Each task is rendered as an <li class="task-item"> containing:
 *   - a checkbox (.task-checkbox) reflecting the done state
 *   - a <span class="task-text"> with the task description
 *   - an edit button (.task-edit-btn)
 *   - a delete button (.task-delete-btn)
 * Tasks with done === true also receive the "done" class on the <li>.
 *
 * @returns {void}
 */
function renderTasks() {
  const taskList = document.getElementById('task-list');
  taskList.innerHTML = '';

  getSortedTasks().forEach(function (task) {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.done ? ' done' : '');
    li.dataset.id = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.done;
    checkbox.setAttribute('aria-label', 'Mark task as ' + (task.done ? 'incomplete' : 'complete'));

    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;

    const editBtn = document.createElement('button');
    editBtn.className = 'task-edit-btn';
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', 'Edit task');

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.setAttribute('aria-label', 'Delete task');

    li.appendChild(checkbox);
    li.appendChild(textSpan);
    li.appendChild(editBtn);
    li.appendChild(deleteBtn);
    taskList.appendChild(li);
  });
}

/**
 * Add a new task with the given text.
 * Trims the input; rejects (retains focus on #task-input) if empty or
 * whitespace-only. Otherwise creates a new task object, appends it to tasks,
 * persists, re-renders, and clears the input field.
 *
 * @param {string} text - The raw text from the task input field.
 * @returns {void}
 */
function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    document.getElementById('task-input').focus();
    return;
  }
  const normalised = trimmed.toLowerCase();
  const isDuplicate = tasks.some(function (t) { return t.text.toLowerCase() === normalised; });
  if (isDuplicate) {
    const input = document.getElementById('task-input');
    input.classList.add('input-error');
    input.focus();
    input.addEventListener('input', function () { input.classList.remove('input-error'); }, { once: true });
    return;
  }
  tasks.push({ id: Date.now().toString(), text: trimmed, done: false });
  saveTasks();
  renderTasks();
  document.getElementById('task-input').value = '';
}

/**
 * Delete the task with the given id.
 * Filters it out of the in-memory array, persists, and re-renders.
 *
 * @param {string} id - The id of the task to remove.
 * @returns {void}
 */
function deleteTask(id) {
  tasks = tasks.filter(function (task) { return task.id !== id; });
  saveTasks();
  renderTasks();
}

/**
 * Toggle the completion state of the task with the given id.
 * Flips the done boolean, persists, and re-renders.
 *
 * @param {string} id - The id of the task to toggle.
 * @returns {void}
 */
function toggleTask(id) {
  const task = tasks.find(function (t) { return t.id === id; });
  if (task) {
    task.done = !task.done;
    saveTasks();
    renderTasks();
  }
}

/**
 * Switch a task item into inline edit mode.
 * Replaces the display span with a pre-filled <input class="task-edit-input">
 * and a save button (.task-save-btn); hides the edit and delete buttons.
 *
 * @param {string} id - The id of the task to edit.
 * @returns {void}
 */
function startEditTask(id) {
  const li = document.querySelector('#task-list [data-id="' + id + '"]');
  if (!li) return;

  const task = tasks.find(function (t) { return t.id === id; });
  if (!task) return;

  const textSpan = li.querySelector('.task-text');
  const editBtn = li.querySelector('.task-edit-btn');
  const deleteBtn = li.querySelector('.task-delete-btn');

  // Replace the text span with an edit input
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'task-edit-input';
  editInput.value = task.text;
  editInput.setAttribute('aria-label', 'Edit task text');

  const saveBtn = document.createElement('button');
  saveBtn.className = 'task-save-btn';
  saveBtn.textContent = 'Save';
  saveBtn.setAttribute('aria-label', 'Save task edit');

  li.replaceChild(editInput, textSpan);
  li.insertBefore(saveBtn, editBtn);

  editBtn.style.display = 'none';
  deleteBtn.style.display = 'none';

  editInput.focus();
  // Place cursor at end of text
  editInput.setSelectionRange(editInput.value.length, editInput.value.length);
}

/**
 * Confirm an inline edit for the task with the given id.
 * Trims newText; if empty/whitespace, restores the original text and exits
 * edit mode without mutating tasks or writing to storage. Otherwise updates
 * the task text, persists, and re-renders.
 *
 * @param {string} id      - The id of the task being edited.
 * @param {string} newText - The raw text from the edit input.
 * @returns {void}
 */
function confirmEditTask(id, newText) {
  const trimmed = newText.trim();
  if (!trimmed) {
    // Reject the edit — just re-render to restore the original display
    renderTasks();
    return;
  }
  const normalised = trimmed.toLowerCase();
  const isDuplicate = tasks.some(function (t) { return t.id !== id && t.text.toLowerCase() === normalised; });
  if (isDuplicate) {
    const li = document.querySelector('#task-list [data-id="' + id + '"]');
    if (li) {
      const editInput = li.querySelector('.task-edit-input');
      if (editInput) {
        editInput.classList.add('input-error');
        editInput.addEventListener('input', function () { editInput.classList.remove('input-error'); }, { once: true });
      }
    }
    return;
  }
  const task = tasks.find(function (t) { return t.id === id; });
  if (task) {
    task.text = trimmed;
    saveTasks();
    renderTasks();
  }
}

/**
 * Initialise the Todo List panel.
 * Loads persisted tasks, renders them, and attaches all event listeners:
 *   - click on #task-add-btn → addTask
 *   - keydown Enter on #task-input → addTask
 *   - event delegation on #task-list for checkbox change, edit, delete, save
 *
 * @returns {void}
 */
function initTodoList() {
  loadTasks();

  // Load persisted sort order with validation fallback
  const VALID_SORT_ORDERS = ['default', 'name-asc', 'name-desc', 'incomplete-first', 'complete-first'];
  const stored = storageReadValue(SORT_ORDER_KEY, 'default');
  activeSortOrder = VALID_SORT_ORDERS.includes(stored) ? stored : 'default';
  document.getElementById('sort-select').value = activeSortOrder;

  renderTasks();

  // Sort select change handler
  document.getElementById('sort-select').addEventListener('change', function (event) {
    activeSortOrder = event.target.value;
    storageWriteValue(SORT_ORDER_KEY, activeSortOrder);
    renderTasks();
  });

  // Add button
  document.getElementById('task-add-btn').addEventListener('click', function () {
    addTask(document.getElementById('task-input').value);
  });

  // Enter key on input
  document.getElementById('task-input').addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      addTask(document.getElementById('task-input').value);
    }
  });

  // Event delegation on the task list
  document.getElementById('task-list').addEventListener('change', function (event) {
    if (event.target.classList.contains('task-checkbox')) {
      const id = event.target.closest('.task-item').dataset.id;
      toggleTask(id);
    }
  });

  document.getElementById('task-list').addEventListener('click', function (event) {
    const li = event.target.closest('.task-item');
    if (!li) return;
    const id = li.dataset.id;

    if (event.target.classList.contains('task-edit-btn')) {
      startEditTask(id);
    } else if (event.target.classList.contains('task-delete-btn')) {
      deleteTask(id);
    } else if (event.target.classList.contains('task-save-btn')) {
      const editInput = li.querySelector('.task-edit-input');
      if (editInput) {
        confirmEditTask(id, editInput.value);
      }
    }
  });
}

// =============================================================================
// 6. QUICK LINKS
// =============================================================================

// --- 5.1 Link data -----------------------------------------------------------

let links = [];

/**
 * Reads the link collection from localStorage and assigns it to `links`.
 */
function loadLinks() {
  links = storageRead(LINKS_KEY);
}

/**
 * Serialises the current `links` array to localStorage.
 */
function saveLinks() {
  storageWrite(LINKS_KEY, links);
}

// --- 5.2 Render --------------------------------------------------------------

/**
 * Clears #link-list and re-renders every link from the in-memory `links` array.
 * Each entry is an <a class="link-btn"> that opens in a new tab, plus a delete
 * button with class .link-delete-btn.
 */
function renderLinks() {
  const linkList = document.getElementById('link-list');
  linkList.innerHTML = '';

  links.forEach(function (link) {
    const item = document.createElement('div');
    item.className = 'link-item';
    item.dataset.id = link.id;

    const anchor = document.createElement('a');
    anchor.className = 'link-btn';
    anchor.href = link.url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = link.label;

    const deleteButton = document.createElement('button');
    deleteButton.className = 'link-delete-btn';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', 'Delete link ' + link.label);

    item.appendChild(anchor);
    item.appendChild(deleteButton);
    linkList.appendChild(item);
  });
}

// --- 5.3 Mutations -----------------------------------------------------------

/**
 * Validates label and url, then adds a new link to the collection.
 * Rejects (and marks the offending input with class "input-error") if either
 * field is empty or whitespace-only.
 * On success, saves, re-renders, and clears both inputs.
 *
 * @param {string} label
 * @param {string} url
 */
function addLink(label, url) {
  const trimmedLabel = label.trim();
  const trimmedUrl = url.trim();

  const labelInput = document.getElementById('link-label-input');
  const urlInput = document.getElementById('link-url-input');

  // Clear previous error state
  labelInput.classList.remove('input-error');
  urlInput.classList.remove('input-error');

  let hasError = false;

  if (!trimmedLabel) {
    labelInput.classList.add('input-error');
    labelInput.focus();
    hasError = true;
  }

  if (!trimmedUrl) {
    urlInput.classList.add('input-error');
    if (!hasError) {
      urlInput.focus();
    }
    hasError = true;
  }

  if (hasError) {
    return;
  }

  links.push({
    id: Date.now().toString(),
    label: trimmedLabel,
    url: trimmedUrl,
  });

  saveLinks();
  renderLinks();

  labelInput.value = '';
  urlInput.value = '';
}

/**
 * Removes the link with the given id from the collection, then saves and
 * re-renders.
 *
 * @param {string} id
 */
function deleteLink(id) {
  links = links.filter(function (link) {
    return link.id !== id;
  });
  saveLinks();
  renderLinks();
}

// --- 5.4 Init ----------------------------------------------------------------

/**
 * Loads persisted links, renders them, and wires up all event listeners for
 * the Quick Links panel.
 */
function initQuickLinks() {
  loadLinks();
  renderLinks();

  // Add button
  document.getElementById('link-add-btn').addEventListener('click', function () {
    addLink(
      document.getElementById('link-label-input').value,
      document.getElementById('link-url-input').value
    );
  });

  // Event delegation on the link list for delete buttons
  document.getElementById('link-list').addEventListener('click', function (event) {
    if (event.target.classList.contains('link-delete-btn')) {
      const item = event.target.closest('.link-item');
      if (item) {
        deleteLink(item.dataset.id);
      }
    }
  });
}

// =============================================================================
// 7. INIT
// =============================================================================

document.addEventListener('DOMContentLoaded', function () {
  initTheme();          // first — prevents theme flash
  initGreetingPanel();
  initFocusTimer();
  initTodoList();
  initQuickLinks();
});
