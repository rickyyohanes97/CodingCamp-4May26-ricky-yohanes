# Tech Stack

## Core Technologies

- **HTML5** — single `index.html` entry point
- **CSS3** — one stylesheet at `css/styles.css`
- **Vanilla JavaScript (ES6+)** — one script file at `js/app.js`
- **No frameworks, no libraries, no build tools, no package manager**

## Browser APIs Used

- `setInterval` / `clearInterval` — live clock and focus timer
- `localStorage` — persisting tasks and quick links (JSON serialized)
- `Date` — time/date display and greeting logic

## Compatibility

Must work in current stable releases of Chrome, Firefox, Edge, and Safari.
Must work when opened via `file://` protocol (no server required).

## Commands

There are no build, compile, or test commands. To run the app:

- Open `index.html` directly in a browser, **or**
- Serve the project root with any static file server, e.g.:
  ```
  npx serve .
  python -m http.server 8080
  ```

## Testing

No test framework is configured. Correctness is validated manually in the browser and through property-based tests described in the spec (Local Storage round-trip, timer state transitions, task/link CRUD behavior).
