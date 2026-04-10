# FileFlow AI — Complete Project Documentation

> **Version 3 · Lumina Mono Theme · "Professional Serenity"**
> A fully client-side, AI-simulated file management web application

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Frontend Technologies](#3-frontend-technologies)
4. [Backend / Logic Layer](#4-backend--logic-layer)
5. [Design System — Lumina Mono](#5-design-system--lumina-mono)
6. [File & Folder Structure](#6-file--folder-structure)
7. [How Each Page Works](#7-how-each-page-works)
8. [Core Systems Explained](#8-core-systems-explained)
9. [Demo Guide — Every Button Explained](#9-demo-guide--every-button-explained)
10. [Login & Signup — How It Works](#10-login--signup--how-it-works)
11. [AI Engine — How It Works](#11-ai-engine--how-it-works)
12. [Data Persistence](#12-data-persistence)
13. [Running the App](#13-running-the-app)

---

## 1. Project Overview

FileFlow AI is a **single-page, multi-section web application** built to simulate an AI-powered file management system. It is designed as a college project / portfolio piece that demonstrates:

- Modern frontend architecture with no build tools
- Client-side AI simulation (classification, duplicate detection)
- Full CRUD operations on files stored in `localStorage`
- A polished, production-grade user interface using a custom design system
- Responsive design across all screen sizes

**The app has NO real backend server.** All data lives in the browser's `localStorage`. The "AI" is simulated using JavaScript logic. This means it runs on any device without any installation beyond a web browser.

---

## 2. Technology Stack

### Summary Table

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Structure | **HTML5** | Page markup and semantic layout |
| Styling | **CSS3** (Vanilla) | Design system, animations, responsive layout |
| Logic | **JavaScript (ES6+)** | All app logic, AI simulation, data handling |
| Storage | **localStorage API** | Persistent file data (no database needed) |
| Charts | **HTML5 Canvas API** | Analytics charts (donut, bar, sparkline) |
| Fonts | **Google Fonts** (Manrope + Inter) | Typography system |
| Server | **Python http.server** (optional) | Simple local file server for development |
| AI Simulation | **Vanilla JavaScript** | File classification, duplicate detection |

### Key Design Decisions

| Decision | Why |
|----------|-----|
| No React/Vue/Angular | Keeps it portable, no build step, easier to understand for a college project |
| No TailwindCSS | Full control over the design system, no purging complexity |
| No backend server | Can run on any device — just open the HTML file |
| No npm dependencies | Zero configuration, no `node_modules` |
| CSS Custom Properties | Enables a true design token system like a real design system |

---

## 3. Frontend Technologies

### 3.1 HTML5

**Where:** All `.html` files (`index.html`, `dashboard.html`, `login.html`, `features.html`, `about.html`, `contact.html`)

**Key HTML5 features used:**

#### Semantic Elements
```html
<nav>    — Navigation bar
<main>   — Main content area
<aside>  — Sidebar navigation
<section>— Page sections (hero, features, pricing)
<footer> — Page footer
<header> — Dashboard top bar
<article>— Not used directly but implied in card components
```

#### Form Features
```html
<input type="email" required>     — Built-in email validation
<input type="password">           — Secure password field
<input type="file" multiple>      — File picker (multi-file)
<input type="range">              — AI confidence threshold slider
<input type="checkbox">           — Remember me, Terms agree
<textarea>                        — Multi-line text (contact form)
<select>                          — Dropdown menus (category filter)
```

#### Data Attributes
Used throughout for JavaScript hooks:
```html
data-page="dashboard"    — Identifies which JS init() to call
data-panel="files"       — Links tabs to their panels
data-dropdown="user-menu"— Connects triggers to dropdowns
data-view="grid"         — View mode toggle (grid/list)
data-count="12800"       — Counter animation target values
data-tooltip="Preview"   — CSS tooltip content
```

#### Drag & Drop API
```html
<!-- The drop zone HTML is simple -->
<div class="drop-zone" id="main-drop-zone">...</div>

<!-- The JS listens to these HTML5 events: -->
dragover  — File being dragged over the zone
dragleave — File left the zone
drop      — File was dropped
```

---

### 3.2 CSS3 (Vanilla)

**Files:** `css/lumina.css`, `css/index.css`, `css/dashboard.css`, `css/auth.css`, `css/pages.css`

#### CSS Custom Properties (Design Tokens)
```css
/* In lumina.css — the single source of truth */
:root {
  --secondary: #3f637f;     /* Sky blue — primary accent */
  --r-xl: 24px;             /* Border radius for cards */
  --sp-8: 32px;             /* Spacing unit */
  --shadow-md: 0 6px 24px rgba(45,52,53,.07);
  --t-base: 250ms cubic-bezier(.4,0,.2,1);  /* Animation timing */
}
```
Every color, spacing, radius, and animation timing is defined once as a variable and reused everywhere. Change `--secondary` once → the whole app updates.

#### CSS Grid & Flexbox
```css
/* Dashboard stats: 4 equal columns */
.stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 20px; }

/* File cards: auto-fit with min 200px */
.files-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px,1fr)); }

/* Navbar: horizontal layout */
.nav-inner { display: flex; align-items: center; justify-content: space-between; }
```

#### CSS Animations
```css
/* Float animation — used on hero visual cards */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-8px); }
}

/* Scroll reveal — elements fade up when scrolled into view */
.reveal { opacity: 0; transform: translateY(32px); transition: opacity .6s ease, transform .6s ease; }
.reveal.visible { opacity: 1; transform: translateY(0); }

/* Staggered delays — children animate one after another */
.d-100 { animation-delay: .1s; }
.d-200 { animation-delay: .2s; }
/* ...up to .d-800 */
```

#### Glassmorphism
```css
/* Used on hero overlay cards and modals */
.card-glass {
  background: rgba(255,255,255,.85);
  backdrop-filter: blur(16px);       /* The essential property */
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255,255,255,.6);
  box-shadow: 0 6px 24px rgba(45,52,53,.07);
}
```

#### Responsive Design
Three main breakpoints used:
```css
@media (max-width: 1024px) { /* Tablet — collapse sidebar, stack grids */ }
@media (max-width: 768px)  { /* Mobile — hide nav links, show hamburger */ }
@media (max-width: 480px)  { /* Small mobile — single column everything */ }
```

---

### 3.3 JavaScript (ES6+)

**Files:** `js/app.js`, `js/index.js`, `js/dashboard.js`, `js/auth.js`, `js/contact.js`

#### Modern JavaScript Features Used

**Arrow Functions**
```js
const handler = (e) => { /* ... */ };
files.filter(f => f.starred);
```

**Destructuring**
```js
const { name, email } = Store.get('user', {});
const [a, b] = duplicatePair;
```

**Template Literals**
```js
// Used extensively to build HTML strings
tbody.innerHTML = files.map(f => `
  <tr>
    <td>${f.name}</td>
    <td>${FileUtils.formatSize(f.size)}</td>
  </tr>
`).join('');
```

**Spread Operator**
```js
// Immutable state update (never mutate directly)
Store.set('files', files.map(f =>
  f.id === id ? { ...f, starred: !f.starred } : f
));
```

**Async/Await**
```js
// Upload processing uses async for sequential file handling
async function processUploadQueue() {
  for (const q of toProcess) {
    await simulateProgress(barId, 100);  // waits for each file
    // ...
  }
}
```

**IntersectionObserver API**
```js
// Scroll reveal — watches when elements enter the viewport
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
```

**Modules (Object Pattern)**
```js
// Each system is an object with methods — keeps code organized
const Store = {
  get(key, fallback) { /* ... */ },
  set(key, val)  { /* ... */ },
  push(key, item){ /* ... */ },
};

const Toast = {
  show(message, type) { /* ... */ },
  success(msg) { return this.show(msg, 'success'); },
  error(msg)   { return this.show(msg, 'error'); },
};
```

---

## 4. Backend / Logic Layer

Since there is no real server, the "backend" is JavaScript running in the browser. Here's how each backend concern is handled:

### 4.1 Database → localStorage

```
Real app:    MySQL / PostgreSQL → stores files, users, metadata
FileFlow AI: localStorage → same data, stored as JSON in the browser
```

**How it works:**
```js
// The Store object wraps localStorage with a simple API
const Store = {
  get(key, fallback = null) {
    try {
      const val = localStorage.getItem(`ff_${key}`);
      return val ? JSON.parse(val) : fallback;
    } catch { return fallback; }
  },
  set(key, val) {
    localStorage.setItem(`ff_${key}`, JSON.stringify(val));
  },
  push(key, item) {
    const arr = this.get(key, []);
    arr.unshift(item);     // add to front (newest first)
    this.set(key, arr);
    return arr;
  }
};

// Usage examples:
Store.get('files', []);              // Get all files (default: empty array)
Store.set('user', { name: 'Alex' }); // Save user
Store.push('files', newFile);        // Add a file to the front of the array
```

**Data stored:**
```
localStorage key: ff_user     → { name, email, plan, storage_used, ... }
localStorage key: ff_files    → [ array of file objects ]
localStorage key: ff_activity → [ array of activity log items ]
localStorage key: ff_trash    → [ array of deleted files ]
localStorage key: ff_prefs    → { auto_classify, dupes, confidence }
localStorage key: ff_seeded   → true (prevents re-seeding on reload)
```

**Each file object looks like:**
```json
{
  "id": "f001",
  "name": "Q4_Report_2024.pdf",
  "type": "pdf",
  "size": 2456000,
  "category": "Documents",
  "tags": ["finance", "report"],
  "uploaded": "2025-03-15",
  "modified": "2025-03-20",
  "starred": true,
  "ai_score": 0.97,
  "duplicate": false
}
```

---

### 4.2 Authentication → Simulated

```
Real app:    JWT tokens, bcrypt password hashing, session cookies
FileFlow AI: Any email/password works — saves user object to localStorage
```

**Sign In flow:**
1. User enters email + password
2. JavaScript waits 1.2 seconds (simulates server round-trip)
3. Any valid-looking credentials are accepted
4. User data is saved to `localStorage`
5. Redirect to `dashboard.html`

**Sign Up flow:**
1. User fills name, email, password
2. Password strength is checked in real-time (client-side)
3. After 1.4 sec delay, user is created in `localStorage`
4. Demo data is seeded (12 sample files)
5. Redirect to `dashboard.html`

---

### 4.3 File Storage → In-Memory

```
Real app:    AWS S3, Google Cloud Storage, or local disk
FileFlow AI: File metadata stored as JSON, file bytes never saved
```

When you "upload" a file:
1. The File object from the browser `<input>` is read
2. Metadata (name, size, type) is extracted
3. The AI classifier assigns a category
4. A new file object (just metadata) is saved to `localStorage`
5. The actual file bytes are **never stored** — just the metadata

This is intentional — it keeps the app lightweight. In a real app, you'd use `FileReader` to read actual content or upload to a server.

---

### 4.4 AI Classification → Rule-Based JS

```
Real app:    Python ML model (TensorFlow/PyTorch) running on a server
FileFlow AI: JavaScript decision table based on file extension
```

```js
const AI = {
  classify(filename) {
    const ext = FileUtils.ext(filename);  // get file extension
    const map = {
      pdf:  'Documents',  doc:  'Documents',  docx: 'Documents',
      jpg:  'Images',     png:  'Images',     svg:  'Images',
      mp4:  'Videos',     mov:  'Videos',
      mp3:  'Audio',
      zip:  'Archives',   rar:  'Archives',
      xlsx: 'Sheets',     csv:  'Sheets',
      pptx: 'Presentations',
      fig:  'Design',     sketch: 'Design',
      // ...
    };
    return map[ext] || 'Documents';
  },

  confidence() {
    // Returns a realistic-looking score between 82-97%
    return (Math.random() * 0.15 + 0.82).toFixed(2);
  },

  findDuplicates(files) {
    const seen = {};
    const dupes = [];
    files.forEach(f => {
      // Key = file size + cleaned filename (removes "copy" suffixes)
      const key = f.size + '_' + f.name.replace(/\s*copy\s*/i,'').trim();
      if (seen[key]) { dupes.push(f.id); dupes.push(seen[key]); }
      else seen[key] = f.id;
    });
    return [...new Set(dupes)];
  }
};
```

---

### 4.5 Charts → HTML5 Canvas

```
Real app:    Chart.js, D3.js, Recharts
FileFlow AI: Raw HTML5 Canvas 2D API — no library
```

The analytics page draws three types of charts manually:

**Donut Chart:**
```js
function drawDonutChart(canvasId, data, legendId) {
  const ctx = canvas.getContext('2d');
  let angle = -Math.PI/2;  // start at 12 o'clock

  entries.forEach(([key, val], i) => {
    const slice = (val/total) * Math.PI * 2;  // portion of circle
    ctx.beginPath();
    ctx.arc(cx, cy, r, angle, angle + slice);  // draw arc
    ctx.fillStyle = colors[i];
    ctx.fill();
    angle += slice;
  });

  // Draw hollow center to make it a donut
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI*2);
  ctx.fillStyle = '#fff';
  ctx.fill();
}
```

**Sparkline (Timeline):**
```js
function drawTimeline(canvasId) {
  // Plot data points as x,y coordinates
  points.forEach((v, i) => {
    const x = pad + i * stepX;
    const y = pad + (1 - v/maxV) * (h - 2*pad);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();  // draw the line
}
```

---

## 5. Design System — Lumina Mono

All design decisions live in `css/lumina.css`. This file is the **single source of truth** for the entire visual language.

### 5.1 Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--bg` | `#f9f9f9` | Page background |
| `--s-lowest` | `#ffffff` | Cards, modals (highest elevation) |
| `--s-low` | `#f2f4f4` | Section backgrounds, inputs |
| `--s-high` | `#e4e9ea` | Borders (via background shift) |
| `--primary` | `#5f5e5e` | Charcoal — buttons, text |
| `--secondary` | `#3f637f` | Sky blue — links, active states |
| `--tertiary` | `#6f5a5a` | Dusty rose — accents, tags |
| `--inverse-s` | `#0c0f0f` | Dark backgrounds (footer, login) |
| `--error` | `#9f403d` | Error states, danger buttons |

### 5.2 Typography Scale

| Class | Size | Weight | Font | Usage |
|-------|------|--------|------|-------|
| `.display-xl` | clamp(2.5rem, 6vw, 4.5rem) | 800 | Manrope | Hero title |
| `.display-lg` | clamp(2rem, 5vw, 3.5rem) | 800 | Manrope | Page titles |
| `.display-md` | clamp(1.75rem, 4vw, 2.75rem) | 700 | Manrope | Section titles |
| `.headline-lg` | clamp(1.5rem, 3vw, 2.25rem) | 700 | Manrope | Dashboard titles |
| `.headline-sm` | 1.25rem | 600 | Manrope | Card headings |
| `.body-lg` | 1rem | 400 | Inter | Paragraphs |
| `.label-sm` | 0.6875rem | 500 | Inter | Uppercase labels |

The `clamp()` function makes typography fluid — it automatically scales between a minimum and maximum size based on viewport width, without any JavaScript.

### 5.3 Component Library

Every UI element is a CSS class in `lumina.css`:

```css
/* Buttons */
.btn            — base button
.btn-primary    — dark charcoal button (main CTAs)
.btn-secondary  — light blue button
.btn-outline    — transparent with border
.btn-ghost      — no background, text color
.btn-danger     — red for destructive actions
.btn-sm / .btn-lg / .btn-xl — size modifiers

/* Chips/Badges */
.chip-primary / .chip-secondary / .chip-tertiary
.chip-success / .chip-error / .chip-warning

/* Cards */
.card        — white card with shadow
.card-glass  — glassmorphism card (blur + transparent)
.card-surface— grey surface card

/* Layout */
.container    — max 1200px centered
.container-sm — max 800px (article-width)
.grid-2/3/4  — CSS Grid shortcuts
```

---

## 6. File & Folder Structure

```
fileflow-ai/
│
├── index.html          ← Landing / Marketing page
├── dashboard.html      ← Main app (9 panels inside one page)
├── login.html          ← Authentication (sign in + sign up)
├── features.html       ← Feature showcase page
├── about.html          ← Company / team page
├── contact.html        ← Support & contact form
├── server.py           ← Optional: Python local server
├── README.md           ← Quick start guide
├── DOCUMENTATION.md    ← This file
│
├── css/
│   ├── lumina.css      ← 🎨 MASTER design system (load on every page)
│   ├── index.css       ← Landing page specific styles
│   ├── dashboard.css   ← Dashboard layout, sidebar, panels
│   ├── auth.css        ← Login / signup page
│   └── pages.css       ← features.html, about.html, contact.html
│
└── js/
    ├── app.js          ← 🧠 CORE — loaded on every page
    │                      Contains: Store, Toast, Modal, Nav, Sidebar,
    │                               ScrollReveal, Dropdown, FileUtils,
    │                               Search, AI engine, initDropZone
    │
    ├── index.js        ← Landing page: stat counters, pricing toggle, FAQ
    ├── dashboard.js    ← All dashboard logic (overwhelming but commented)
    ├── auth.js         ← Login/signup form logic, password strength
    └── contact.js      ← Contact form, chat widget, attachments
```

### How Pages Load Their JS

Each page declares `data-page="pagename"` on `<body>`:
```html
<body data-page="dashboard">
```

Then in `app.js`:
```js
document.addEventListener('DOMContentLoaded', () => {
  // ... shared init ...
  const page = document.body.dataset.page;
  if (page && window[`init_${page}`]) window[`init_${page}`]();
  // → calls init_dashboard() automatically
});
```

This pattern means each page's JS file just exports a single `init_pagename()` function.

---

## 7. How Each Page Works

### 7.1 Landing Page (index.html)

**What it does:** Marketing homepage with all the sections.

**Sections:**
1. **Hero** — Big headline, hero card stack (floating glassmorphism cards), CTA buttons
2. **Stats Bar** — Animated counters (12,800+, 98%, 2.4B, 65%) triggered on scroll
3. **Features Grid** — 6 feature cards with icons
4. **How It Works** — 3-step process
5. **Dashboard Preview** — Mockup of the dashboard UI
6. **Testimonials** — 3 customer quotes
7. **Pricing** — 3 plans with monthly/yearly toggle
8. **FAQ** — Accordion-style questions
9. **CTA** — Call to action dark section
10. **Footer** — Links, social, copyright

**Key JS (index.js):**
- Stat counter animation using `requestAnimationFrame`
- Pricing toggle switches between monthly/yearly prices with smooth animation
- FAQ accordion: clicking opens one item, closes any other open item
- Scroll-triggered reveals via `IntersectionObserver`

---

### 7.2 Dashboard (dashboard.html)

**What it does:** The full application. One HTML file with 9 hidden panels — clicking a tab shows the relevant panel.

**Panel switching:**
```js
window.switchPanel = function(panel) {
  // Hide all panels, show the one clicked
  document.querySelectorAll('.dash-panel')
    .forEach(p => p.classList.toggle('active', p.id === `panel-${panel}`));
};
```

**9 Panels:**

| Panel ID | Tab Label | What it shows |
|----------|-----------|---------------|
| `overview` | Overview | Welcome, stats, recent files, activity feed |
| `files` | Files | All files in grid or list view |
| `upload` | Upload | Drag & drop zone + upload queue |
| `ai-scan` | AI Scanner | Scan results, category bars, confidence scores |
| `duplicates` | Duplicates | Paired duplicate files with similarity % |
| `analytics` | Analytics | 4 canvas charts (donut, bar, pie, sparkline) |
| `starred` | Starred | Only files where `starred: true` |
| `trash` | Trash | Soft-deleted files with restore option |
| `settings` | Settings | Profile form, AI preferences, danger zone |

---

### 7.3 Login Page (login.html)

See section 10 for detailed explanation.

---

### 7.4 Features Page (features.html)

**What it does:** Showcases 4 major features with alternating layout (text left/visual right, then flip).

- Each feature has a **live mockup** — an interactive-looking card built in HTML/CSS
- The "flip" is done with `direction: rtl` on `.feature-detail-flip` (CSS hack)
- Mini-features grid at the bottom: 9 smaller features in 3 columns

---

### 7.5 About Page (about.html)

**What it does:** Company story, mission, team cards, and job openings.

- **Timeline:** Uses a CSS `::before` pseudo-element as the vertical line, absolutely positioned
- **Team cards:** Gradient avatar + hover lift
- **Stats:** 4-column grid with border separators

---

### 7.6 Contact Page (contact.html)

**What it does:** Support form + live chat widget + system status.

**Features:**
- Contact type tabs (General, Bug Report, Billing, Feature, Sales) that dynamically change the form fields
- File attachment zone with drag & drop
- Real-time form validation
- **Simulated submission** — after 1.5 sec, shows success message
- **Live chat widget** — pops up from bottom-right corner with bot responses
- System status indicators with pulsing green dots

---

## 8. Core Systems Explained

### 8.1 Toast Notification System

**Where:** `js/app.js` → `const Toast = { ... }`

Shows pop-up messages in the bottom-right corner. Used throughout the app.

```js
// Usage anywhere in the app:
Toast.success('File uploaded!');
Toast.error('Something went wrong');
Toast.info('Processing...');
Toast.warning('Duplicate found');
```

**How it works:**
1. Creates a container `<div class="toast-container">` in the DOM (once)
2. Each `Toast.show()` creates a new `<div class="toast">` element
3. Uses `requestAnimationFrame` to trigger the CSS enter animation
4. After `duration` ms, removes the `show` class (CSS exit animation)
5. After 400ms more, removes the element from DOM

---

### 8.2 Modal System

**Where:** `js/app.js` → `const Modal = { ... }`

Manages overlay/popup dialogs. Used for file preview and confirmations.

```js
// To open any modal:
Modal.open('preview-modal');   // adds class 'open'

// To close:
Modal.close('preview-modal');  // removes class 'open'
Modal.closeAll();              // closes everything
```

**Auto-close behaviors (set up once in app.js):**
- Click on the dark overlay → `closeAll()`
- Click the `✕` button → `close()` for that modal
- Press `Escape` key → `closeAll()`

---

### 8.3 Scroll Reveal System

**Where:** `js/app.js` → `const ScrollReveal = { ... }`

Any element with class `reveal` starts invisible and slides up when scrolled into view.

```html
<!-- Add to any element: -->
<div class="reveal">I animate on scroll</div>
<div class="reveal d-200">I animate 200ms later</div>
```

```js
// Uses IntersectionObserver — efficient, no scroll event listener
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');  // triggers CSS transition
      io.unobserve(e.target);             // stop watching after first reveal
    }
  });
}, { threshold: 0.12 });  // 12% of element must be visible
```

---

### 8.4 Search System

**Where:** `js/app.js` → `const Search = { ... }`

Real-time file search with debouncing.

```js
const Search = {
  debounce(fn, ms = 300) {
    return (...args) => {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => fn(...args), ms);
    };
  },
  filter(files, query) {
    const q = query.toLowerCase();
    return files.filter(f =>
      f.name.toLowerCase().includes(q) ||       // search by name
      f.category?.toLowerCase().includes(q) ||  // or category
      f.tags?.some(t => t.toLowerCase().includes(q)) // or tags
    );
  }
};
```

**Debouncing** means the search doesn't fire on every keystroke — it waits 300ms after the user stops typing. This prevents performance issues when searching through large file lists.

---

### 8.5 Drag & Drop

**Where:** `js/app.js` → `function initDropZone(zone, onFiles)`

Used on the Upload panel and Contact attachments.

```js
function initDropZone(zone, onFiles) {
  zone.addEventListener('dragover', e => {
    e.preventDefault();             // required to allow drop
    zone.classList.add('dragging'); // visual feedback
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragging'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('dragging');
    const files = [...e.dataTransfer.files]; // convert FileList to Array
    onFiles?.(files);                        // call the callback
  });
  // Also handles click-to-browse
  zone.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file'; input.multiple = true;
    input.onchange = () => onFiles?.([...input.files]);
    input.click();
  });
}
```

---

### 8.6 File Utilities

**Where:** `js/app.js` → `const FileUtils = { ... }`

Helper functions used everywhere for formatting file data.

```js
FileUtils.formatSize(2456000)   // → "2.3 MB"
FileUtils.ext('report.pdf')     // → "pdf"
FileUtils.icon('pdf')           // → "📄"
FileUtils.color('image')        // → "#a855f7"
FileUtils.timeAgo('2025-03-20') // → "21d ago"
FileUtils.formatDate('2025-03-20') // → "Mar 20, 2025"
```

---

## 9. Demo Guide — Every Button Explained

### 9.1 Landing Page Buttons

| Button | What happens |
|--------|-------------|
| **Get Started Free** (nav) | Goes to `login.html?mode=signup` (opens signup tab) |
| **Sign In** (nav) | Goes to `login.html` (opens signin tab) |
| **Start for free** (hero) | Same as Get Started Free |
| **View Demo** (hero) | Goes directly to `dashboard.html` |
| **Features → Learn more** | Goes to `features.html#classification` (jumps to that section) |
| **Pricing toggle** (Monthly/Yearly) | Animates prices to yearly (20% off) using JS counter effect |
| **Get Started Free** (pricing card) | Goes to `login.html?mode=signup&plan=free` |
| **Start Pro Free Trial** | Goes to `login.html?mode=signup&plan=pro` |
| **FAQ items** | Accordion: click to expand, click again to collapse |
| **Get started free →** (CTA) | Goes to signup |
| **Talk to sales** | Goes to `contact.html` |
| **Google/GitHub social links** (footer) | Goes to `#` (demo placeholder) |

---

### 9.2 Dashboard — Overview Panel

| Button/Element | What happens |
|---------------|-------------|
| **+ Upload Files** button | Switches to the **Upload** panel |
| **View all →** (Recent Files) | Switches to the **Files** panel |
| **👁 eye icon** (file row) | Opens the file **preview modal** |
| **☆ star icon** (file row) | Toggles starred status, saves to localStorage, shows Toast |
| **🗑 delete icon** (file row) | Opens confirm modal → moves file to Trash |
| **Activity items** | Display only — no click action |
| **Stats cards** | Display only — numbers animate on load |

---

### 9.3 Dashboard — Files Panel

| Button/Element | What happens |
|---------------|-------------|
| **Search bar** (top) | Filters files in real-time as you type (debounced 300ms) |
| **Category filter dropdown** | Filters files to that category only |
| **⊞ Grid view** button | Shows files as cards in a grid |
| **≡ List view** button | Shows files as a horizontal list |
| **📤 Upload** button | Switches to Upload panel |
| **File card click** | Opens file preview modal |
| **Checkbox** (appears on hover) | Visual only in demo (bulk select UI) |
| **👁 icon** (on card) | Opens file preview modal |
| **☆ / ★ icon** (on card) | Toggle star — re-renders immediately |
| **🗑 icon** (on card) | Confirm → delete → move to Trash |

---

### 9.4 Dashboard — Upload Panel

| Button/Element | What happens |
|---------------|-------------|
| **Drop zone (entire area)** | Click → opens OS file picker. Drag files → queues them |
| **Browse Files** button | Opens OS file picker (same as clicking zone) |
| **✕ Remove** (queue item) | Removes that file from the upload queue |
| **Clear** button | Empties the entire queue |
| **🚀 Start Upload & AI Scan** | Processes each file one by one: simulates upload progress bar (0→100%), then "AI Scanning" (0→100%), saves metadata to localStorage, shows success Toast for each file |

> **Note:** Files are queued visually. When you click Start Upload, you'll see individual progress bars for each file, then instant categorization appears.

---

### 9.5 Dashboard — AI Scanner Panel

| Button/Element | What happens |
|---------------|-------------|
| **🤖 Run Full Scan** button | Triggers the AI simulation: iterates all files with 200–500ms delay per file, shows progress bar + current filename, runs duplicate detection, updates all files with ai_score and category, shows Toast with results summary |
| **Results table** | Shows each file's category, confidence bar (colored green/amber/red), tags, and status |
| **Scan status chip** | Updates from "Not scanned" to "12 files scanned" |
| **Category bars** | Visual bars showing distribution — update after scan |

---

### 9.6 Dashboard — Duplicates Panel

| Button/Element | What happens |
|---------------|-------------|
| **🔍 Rescan** button | Re-runs duplicate detection algorithm on current files |
| **🗑 Delete All Duplicates** button | Opens confirm modal → if confirmed, removes all duplicate files, saves to `dupes_cleaned` counter, refreshes panel |
| **Delete Copy** (per pair) | Deletes just the copy (not the original), moves to trash |
| **Similarity badge** (e.g. "94% Similar") | Display only — random realistic percentage |

---

### 9.7 Dashboard — Analytics Panel

All charts are rendered automatically when you switch to this panel. They draw using Canvas API.

| Element | What it shows |
|---------|--------------|
| **Storage Breakdown donut** | File counts by category as a donut chart |
| **Category bar chart** | Horizontal bars showing counts, sorted by most files |
| **File Type donut** | Distribution by file extension |
| **Timeline sparkline** | Simulated storage growth over 6 months (Oct–Mar) |
| **Legend items** | Color-coded labels for each category |

---

### 9.8 Dashboard — Starred Panel

Shows only files with `starred: true`. Same card layout as Files panel. All the same actions work (view, unstar, delete).

> **To see files here:** Go to Files panel, hover a card, click the ☆ star, then click the Starred tab.

---

### 9.9 Dashboard — Trash Panel

| Button/Element | What happens |
|---------------|-------------|
| **🗑 Empty Trash** button | Opens confirm → permanently deletes ALL trash items |
| **↩ Restore** (per file) | Moves file back to the main files list |
| **🗑 Purge** (per file) | Permanently deletes just that one file |

---

### 9.10 Dashboard — Settings Panel

| Control | What happens |
|---------|-------------|
| **Full Name / Email inputs** | Editable fields pre-filled from localStorage |
| **Save Changes** button | Updates user in localStorage, shows Toast |
| **Auto-classify toggle** | Saves preference to `ff_prefs` in localStorage |
| **Duplicate detection toggle** | Saves preference |
| **Confidence threshold slider** | Shows live % value as you drag, saves on button click |
| **Save Preferences** button | Saves all AI prefs to localStorage |
| **Clear All Files** (danger) | Confirm modal → wipes all files + activity from localStorage |
| **Reset Demo** button | Clears `ff_seeded` flag → re-seeds original 12 sample files |

---

### 9.11 Top Bar

| Element | What happens |
|---------|-------------|
| **☰ Hamburger** (top-left) | Toggles the sidebar on mobile |
| **Search bar** | Switches to Files panel and filters by query |
| **🤖 AI Scan** button | Switches to AI Scanner panel |
| **📤 Upload** button | Switches to Upload panel |
| **AM avatar** (top-right) | Opens dropdown with: Settings link, Upgrade Plan link, Sign Out |
| **Sign Out** | Goes to `index.html` (demo — no real session to clear) |

---

### 9.12 File Preview Modal

Opens when you click any file card or the 👁 icon.

| Button | What happens |
|--------|-------------|
| **📥 Download** | Shows info Toast ("Downloading... demo mode") |
| **☆ Star / ★ Unstar** | Toggles star and updates files in localStorage |
| **🗑 Delete** | Closes preview → opens confirm modal → moves to trash |
| **✕ Close** | Closes modal |
| **Click outside modal** | Also closes modal |
| **Escape key** | Also closes modal |

---

## 10. Login & Signup — How It Works

### 10.1 Accessing the Login Page

There are 3 ways:

**Method A — Direct URL**
```
Open: login.html
```

**Method B — Clicking "Sign In" in the navbar**
```
index.html → navbar → "Sign In" → login.html
```
Opens with the **Sign In** tab active.

**Method C — Clicking "Get Started Free"**
```
index.html → "Get Started Free" → login.html?mode=signup
```
Opens with the **Create Account** tab active (detected from URL parameter).

---

### 10.2 The Login Page Layout

The page uses a **split layout**:
- **Left side (dark):** Brand panel — FileFlow logo, features list, testimonial quote
- **Right side (light):** Form panel — tabs + form

On mobile (under 900px), the left panel is hidden and only the form shows.

---

### 10.3 Sign In Flow — Step by Step

1. **Open `login.html`** (Sign In tab is default)

2. **Pre-filled credentials appear:**
   - Email: `alex@example.com`
   - Password: `demo1234`
   These are pre-filled so you can sign in instantly without typing.

3. **Click "Sign In to FileFlow":**
   - Button text changes to "Signing in…" and disables
   - A 1.2 second delay simulates a server call
   - User data is saved to localStorage
   - Green success Toast appears: "Welcome back! Redirecting…"
   - After 1 second, redirects to `dashboard.html`

4. **Alternative: Social Login**
   - Click **Google** or **GitHub** button
   - Both panels dim, loading spinner appears
   - Text shows "Connecting to Google/GitHub…"
   - After 2 seconds, saves a user profile and redirects to dashboard

5. **"Forgot password?" link:** Goes to `#` (demo placeholder — no real reset flow)

6. **"Remember me" checkbox:** Visual only — in demo, user is always "remembered" via localStorage

**Error cases:**
- If you clear the email/password fields and submit → shows red error: "Please fill in all fields."

---

### 10.4 Sign Up Flow — Step by Step

1. **Switch to Create Account tab**
   - Click the "Create Account" tab at the top, OR
   - Click "Sign up free →" link at the bottom, OR
   - Come from "Get Started Free" button (URL has `?mode=signup`)

2. **Fill in the form:**
   - First Name + Last Name (two-column layout)
   - Email
   - Password → **watch the strength bar appear live as you type!**
   - Check "I agree to Terms and Privacy Policy"

3. **Password Strength Meter:**
   As you type your password, 4 checks happen instantly:
   ```
   ✓ Length ≥ 8 characters    → +1 point
   ✓ Contains uppercase letter → +1 point
   ✓ Contains a number         → +1 point
   ✓ Contains special char     → +1 point
   ```
   The colored bar below the field shows:
   - 0-1 points → **Red** "Weak"
   - 2 points   → **Orange** "Fair"
   - 3 points   → **Yellow** "Good"
   - 4 points   → **Green** "Strong 🎉"

4. **Click "Create Free Account":**
   - Validates: password ≥ 8 chars, terms checked
   - Shows "Creating account…" with disabled button
   - After 1.4 seconds: saves new user to localStorage, seeds demo files
   - Toast: "Account created! Welcome to FileFlow 🎉"
   - Redirects to dashboard after 1.2 seconds

5. **Validation errors:**
   - If password < 8 chars → red error message under button
   - If Terms not checked → red error: "You must agree to the Terms..."

---

### 10.5 Tab Switching on Login Page

The two tabs (Sign In / Create Account) work as a visual toggle:

```js
window.setMode = function(mode) {
  if (mode === 'signup') {
    // Show signup form, hide signin form
    document.getElementById('form-signin').classList.add('hidden');
    document.getElementById('form-signup').classList.remove('hidden');
    // Update tab active states
    document.getElementById('tab-signin').classList.remove('active');
    document.getElementById('tab-signup').classList.add('active');
  }
  // (else: reverse)
};
```

The **"Sign up free →"** and **"Already have an account?"** links at the bottom also call `toggleMode()`.

---

### 10.6 Password Visibility Toggle

Both password fields have a 👁 icon that toggles between hiding/showing the password:

```js
window.togglePass = function(inputId, btn) {
  const input = document.getElementById(inputId);
  // Toggle the input type
  input.type = input.type === 'password' ? 'text' : 'password';
  // Update the icon
  btn.textContent = input.type === 'password' ? '👁' : '🙈';
};
```

---

### 10.7 What Data Gets Saved on Login/Signup

**Sign In saves:**
```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "loggedIn": true
}
```

**Sign Up saves:**
```json
{
  "name": "Your Full Name",
  "email": "you@example.com",
  "plan": "Free",
  "joined": "2025-04-10T...",
  "storage_used": 0,
  "storage_total": 5,
  "loggedIn": true
}
```
Then immediately seeds 12 demo files to `ff_files` in localStorage.

---

## 11. AI Engine — How It Works

The AI features are simulated in JavaScript using realistic-looking behavior:

### 11.1 Classification

```
Real AI: Convolutional Neural Network analyzes file bytes
Demo AI: Looks at the file extension, returns a category from a lookup table
```

Example:
- `report.pdf` → extension `pdf` → category `Documents`
- `logo.svg` → extension `svg` → category `Images`
- `budget.xlsx` → extension `xlsx` → category `Sheets`

### 11.2 Confidence Scores

```
Real AI: Model's softmax output probability
Demo AI: Math.random() * 0.15 + 0.82 → always between 82% and 97%
```

This ensures scores look realistic and vary between scans.

### 11.3 Duplicate Detection

```
Real AI: Perceptual hashing, deep feature vectors for images
Demo AI: Compares file size + cleaned filename as a string key
```

Two files are "duplicates" if they have:
- Same file size (within 50KB), AND
- Same cleaned filename (removes " copy", "(1)", etc.)

```js
findDuplicates(files) {
  const seen = {};
  files.forEach(f => {
    const key = f.size + '_' + f.name
      .replace(/\s*copy\s*/i, '')
      .replace(/\(\d+\)/, '')
      .trim();
    if (seen[key]) { /* mark both as duplicates */ }
    else seen[key] = f.id;
  });
}
```

The sample data includes `Hero_Image.jpg` and `Hero_Image_copy.jpg` which will always be detected as duplicates.

### 11.4 Scan Animation

When you click "Run Full Scan," the AI processes files one at a time with intentional delays:
```js
for (let i = 0; i < files.length; i++) {
  await new Promise(r => setTimeout(r, 200 + Math.random() * 300));
  // → each file takes 200-500ms (looks like real processing)
  onProgress?.(Math.round(((i+1)/files.length)*100), files[i].name);
}
```

---

## 12. Data Persistence

All data survives page reloads because it's in `localStorage`.

### What persists:

| Data | localStorage key | Survives reload? |
|------|-----------------|-----------------|
| User profile | `ff_user` | ✅ Yes |
| All files | `ff_files` | ✅ Yes |
| Activity log | `ff_activity` | ✅ Yes |
| Trash | `ff_trash` | ✅ Yes |
| AI preferences | `ff_prefs` | ✅ Yes |
| Duplicates cleaned count | `ff_dupes_cleaned` | ✅ Yes |
| Seeded flag | `ff_seeded` | ✅ Yes (prevents re-seed) |

### What does NOT persist:

| Thing | Why |
|-------|-----|
| Actual uploaded file bytes | Never saved — only metadata |
| Upload queue | Lives in a JS variable — cleared on reload |
| Chat widget messages | Lives in DOM — cleared on reload |
| Form input values (unsaved) | Browser might keep them, but not guaranteed |

### Resetting all data:

1. Go to Dashboard → Settings panel
2. Scroll to "Danger Zone"
3. Click "Reset Demo" → all data resets to the original 12 seed files
4. OR: Open browser DevTools → Application → Local Storage → clear `ff_*` keys manually

---

## 13. Running the App

### Option 1 — Just Open the File (Simplest)

Double-click `index.html` in your file explorer. It will open in your default browser.

> ⚠️ Some browsers block certain JS features when using `file://` URLs. If anything looks broken, use one of the server options below.

### Option 2 — Python Server

```bash
# Navigate to the project folder in terminal
cd M:/IP_project/fileflow-ai

# Python 3
python -m http.server 8080

# Then open: http://localhost:8080
```

### Option 3 — Python Script (one click)

```bash
python server.py
# Automatically opens browser at http://localhost:8080
```

### Option 4 — VS Code Live Server

1. Install the "Live Server" extension in VS Code
2. Open the `fileflow-ai` folder in VS Code
3. Right-click `index.html` → "Open with Live Server"
4. Automatically reloads when you save changes

### Option 5 — Node.js

```bash
# If you have Node installed
node -e "require('http').createServer((q,r)=>{ ... }).listen(8080)"

# Or with npx (if execution policy allows):
npx serve . --port 8080
```

### Option 6 — PHP

```bash
php -S localhost:8080
```

---

## Quick Reference — Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Escape` | Close any open modal |
| `Enter` (in chat) | Send chat message |
| `Enter` (in search) | Trigger search |
| `Tab` | Navigate form fields |

---

## Browser Compatibility

| Browser | Supported | Notes |
|---------|-----------|-------|
| Chrome 90+ | ✅ Full | Recommended |
| Firefox 88+ | ✅ Full | All features work |
| Safari 14+ | ✅ Full | `-webkit-backdrop-filter` needed (already included) |
| Edge 90+ | ✅ Full | Same as Chrome |
| IE 11 | ❌ No | CSS custom properties not supported |

---

*Documentation written for FileFlow AI v3 — Lumina Mono Theme*
*Last updated: April 2025*
