# PhysioPortal — Physiotherapy Exercise Tracking Portal

**Course:** CSE326 (Internet Programming Laboratory)  
**Project Type:** Group Project (Team of 3)

---

## Team Members

| S.No | Name              | Registration Number |
| :--- | :---------------- | :------------------ |
| 1    | Sk Nurhasan       | 12614701            |
| 2    | Aayan Mahajan     | 12614418             |
| 3    | Lalit Mohan Bhatt | 12614528             |

---

About the Project

**PhysioPortal** is a lightweight, browser-based web application built using vanilla HTML, CSS, and JavaScript. We created it as part of our **CSE326** coursework to make daily physiotherapy routines easier to assign, follow, and track—without needing a complex backend server or external frameworks.

The portal switches smoothly between two roles on the same page:

- **Patient View:** Lets patients see what exercises are scheduled for today, check instructions and durations, mark exercises as complete, track their daily completion percentage, write personal recovery notes, toggle reminders, and print a clean progress report.
- **Therapist / Admin View:** Lets a physiotherapist review patient progress at a glance and assign new exercises with custom schedules (every day, weekdays, weekends, or alternate days).

---

## Key Features

- **Dual-Role Interface:** Instant switching between **Patient** and **Therapist / Admin** dashboards using native HTML `<template>` cloning.
- **Smart Daily Scheduling:** Tracks whether an assigned exercise is due today based on the day of the week and calculates today's completion percentage automatically.
- **Persistent Browser Storage:** Saves all assigned exercise plans, completion dates, notes, and reminder preferences in `localStorage` so data stays intact across page refreshes.
- **Live Date & Clock:** Displays the current date and real-time clock in the header bar.
- **Print-Friendly Reports:** Includes custom `@media print` rules that hide navigation buttons and toasts when printing a patient or staff report.
- **Responsive Design:** Adapts cleanly from desktop multi-column grids down to single-column cards on smaller screens.

---

## Project Structure

```text
PhysioPortal/
├── index.html    # Semantic page shell, hidden seed data, and reusable <template> blocks
├── styles.css    # Responsive Flexbox/Grid layout, color theme, toast styles, and print rules
├── app.js        # State management, schedule logic, DOM rendering, and localStorage persistence
└── README.md     # Project documentation
```

---

## How to Run

Since this project uses pure frontend web technologies with no build tools or dependencies:

1. Download or clone the project folder to your computer.
2. Make sure `index.html`, `styles.css`, and `app.js` are in the same directory.
3. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, or Safari).

---

## Technologies Used

- **HTML5:** Semantic tags (`<header>`, `<nav>`, `<main>`, `<section>`), forms, `data-*` attributes, and `<template>` elements.
- **CSS3:** Flexbox, CSS Grid, custom styling, mobile media queries, and `@media print` stylesheets.
- **JavaScript (ES5/ES6):** DOM manipulation, delegated event listeners, `Date` formatting, and `localStorage` JSON serialization.
