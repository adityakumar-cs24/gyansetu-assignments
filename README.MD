# Employee Management System

A responsive Employee Management System built with plain **HTML, CSS, and JavaScript** — no frameworks, no build step. Records persist in the browser's `localStorage`, acting as a lightweight local database.

## Project Overview

The app lets a user register employees, view them in a table, search/filter the list, edit records, and delete them — all client-side.

## Technologies Used

- **HTML5** — semantic structure (`header`, `section`, `article`, `footer`, `table`)
- **CSS3** — Flexbox/Grid layout, media queries, responsive table
- **JavaScript (ES6+)** — DOM manipulation, form validation, CRUD logic
- **localStorage** — acts as the "database", so data survives page refreshes

## Features

- Add a new employee via a validated registration form
- View all employees in a sortable, responsive table
- Edit an existing employee's details
- Delete an employee record (with confirmation)
- Instant search by employee name
- Filter by department (dropdown is generated dynamically from existing data)
- Data persists automatically between sessions via `localStorage`
- Fully responsive: desktop, tablet, and mobile layouts

## Folder Structure

```
Employee-Management-System/
│
├── index.html
├── style.css
├── script.js
├── README.md
│
├── images/
│
└── data/
    └── employees.js   # starter/seed data used only on first run
```

## How the "database" works

There is no server in this project, so `script.js` includes a small `db` object that
wraps `localStorage`. It exposes `getAll()`, `add()`, `update()`, and `remove()` —
the rest of the app only talks to `db`, never to `localStorage` directly. This keeps
the storage logic swappable: point `db` at a real backend/API later without touching
any other file.

`data/employees.js` only provides the **starter data** the very first time the app
runs (nothing hardcoded inside `script.js` itself). After that, `localStorage`
becomes the single source of truth.

## Installation & Setup

1. Download or clone this folder.
2. Open `index.html` directly in any modern browser (Chrome, Edge, Firefox).
   - No build tools, servers, or dependencies required.
3. Start adding employees — your data will still be there next time you open the page.

## Screenshots

_Add your Desktop and Mobile screenshots here before submission._

## Future Improvements

- Employee profile photo upload
- Sort by name or salary
- Dark/Light mode toggle
- Export employee data as CSV/JSON
- Pagination for large employee lists
- Dashboard cards (total employees, departments, average salary)
- Replace `localStorage` with a real backend + database (e.g., Node.js + MongoDB)

## Author

Aditya Kumar