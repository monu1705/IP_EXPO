# FileFlow AI 🗂

**AI-powered file management — Lumina Mono Theme (Version 3)**

> Professional Serenity · Monochromatic Elegance · Fully Functional Frontend

---

## 🚀 Running Locally

### Option A — Python (no install needed)
```bash
python server.py
```
Opens automatically at `http://localhost:8080`

### Option B — VS Code Live Server
Install the **Live Server** extension, right-click `index.html` → **Open with Live Server**

### Option C — Any static file server
```bash
# Node.js npx
npx serve .

# PHP
php -S localhost:8080
```

---

## 📁 Project Structure

```
fileflow-ai/
├── index.html          ← Landing page
├── dashboard.html      ← Main app dashboard
├── login.html          ← Sign in / Sign up
├── features.html       ← Features showcase
├── about.html          ← About us / Team
├── contact.html        ← Support & contact
├── server.py           ← Local dev server
│
├── css/
│   ├── lumina.css      ← 🎨 Design system (all tokens, components)
│   ├── index.css       ← Landing page styles
│   ├── dashboard.css   ← Dashboard layout & panels
│   ├── auth.css        ← Login/signup styles
│   └── pages.css       ← Features, About, Contact styles
│
└── js/
    ├── app.js          ← Core: Store, Toast, Modal, Nav, AI engine
    ├── index.js        ← Landing: counters, pricing toggle, FAQ
    ├── dashboard.js    ← Dashboard: all panel logic, CRUD, charts
    ├── auth.js         ← Auth: sign in/up, password strength
    └── contact.js      ← Contact: form, chat widget, attachments
```

---

## ✨ Features

| Feature | Status |
|---------|--------|
| 🤖 AI Auto-Classification | ✅ Simulated with client-side engine |
| 🔍 Duplicate Detection | ✅ Hash-based + size comparison |
| ⚡ Smart Search | ✅ Real-time filtering |
| 📊 Storage Analytics | ✅ Canvas charts (donut, bar, sparkline) |
| 📤 File Upload Queue | ✅ Drag & drop with progress |
| ⭐ Starred Files | ✅ Persisted in localStorage |
| 🗑 Trash & Restore | ✅ Soft-delete with recovery |
| ⚙ Settings | ✅ Profile + AI preferences |
| 💬 Live Chat Widget | ✅ Simulated bot replies |
| 📱 Responsive Design | ✅ Mobile-first, all breakpoints |
| 🌈 Lumina Mono Theme | ✅ Full design system |
| 💾 Data Persistence | ✅ localStorage (no backend needed) |

---

## 🎨 Design System — Lumina Mono

The **Lumina Mono** design system defines:
- **Colors**: Neutral monochromatic (#f9f9f9 base) with charcoal, sky-blue, and dusty-rose accents
- **Typography**: Manrope (headlines) + Inter (body)
- **Philosophy**: "Professional Serenity" — whitespace over borders, glassmorphism for depth
- **Animations**: Float, fade-in, scroll-reveal, skeleton loaders

All tokens are in `css/lumina.css` as CSS custom properties.

---

## 🛠 Technical Notes

- **No build step** — pure HTML/CSS/JS, runs anywhere
- **No backend** — all data lives in `localStorage`, seeded on first visit
- **AI simulation** — client-side classification using filename/extension inference
- **Charts** — hand-drawn with HTML5 Canvas (no Chart.js dependency)
- **Demo login** — any email/password works (demo mode)

---

## 📌 Pages

| Page | URL | Description |
|------|-----|-------------|
| Landing | `index.html` | Marketing site with pricing, FAQ, testimonials |
| Dashboard | `dashboard.html` | Full app with 9 panels |
| Login | `login.html` | Sign in / Create account |
| Features | `features.html` | Feature deep-dives |
| About | `about.html` | Team, story, mission |
| Contact | `contact.html` | Support form + live chat |

---

*Built with ♥ using the Lumina Mono design system*
