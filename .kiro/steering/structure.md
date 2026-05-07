# Project Structure

```
/
├── index.html          # Single HTML page — all four panels live here
├── css/
│   └── styles.css      # All styles — exactly one CSS file
├── js/
│   └── app.js          # All behaviour — exactly one JS file
└── README.md
```

## Rules

- **One HTML file** — no routing, no multiple pages.
- **One CSS file** — all styles go in `css/styles.css`. No inline styles, no `<style>` blocks in HTML.
- **One JS file** — all logic goes in `js/app.js`. No inline `<script>` blocks in HTML (except the single `<script src>` tag).
- **No external assets** — no CDN links, no third-party scripts or stylesheets.

## JS Organisation (within app.js)

Group code by panel/concern in this order:

1. **Storage helpers** — read/write wrappers around `localStorage`
2. **Greeting Panel** — clock, date, greeting logic
3. **Focus Timer** — countdown state and controls
4. **Todo List** — task CRUD and rendering
5. **Quick Links** — link CRUD and rendering
6. **Init** — bootstrap calls on `DOMContentLoaded`

## Local Storage Keys

Use fixed, namespaced keys to avoid collisions:

- Tasks: `dashboard_tasks`
- Quick links: `dashboard_links`

## Naming Conventions

- HTML `id` and `class` attributes: `kebab-case`
- JS variables and functions: `camelCase`
- JS constants: `UPPER_SNAKE_CASE`
- No abbreviations in identifiers — prefer `taskList` over `tl`
