# 🔐 AuthFlow — FreeAPI Authentication App

> A complete frontend authentication flow built with vanilla HTML, CSS, and JavaScript.
> Submitted for **ChaiCode Web Dev Cohort 2026** — FreeAPI Build an Authentication App.

## ✨ Features

### Auth Flow
- 📝 **Register** — username, email, password, role selection (User / Admin)
- 🔑 **Login** — username + password with inline validation
- 👤 **Dashboard** — fetch and display current logged-in user profile
- 🚪 **Logout** — clear session via API, redirect to login
- 🔄 **Session persistence** — auto-checks `/current-user` on page load; redirects to dashboard if already logged in

### UX
- ✅ **Success / Error alerts** — inline banners per form with icons
- ⚡ **Loading spinners** — on every submit button while API is in-flight
- 🔍 **Field validation** — client-side checks before hitting API (required, email format, min-length)
- 💪 **Password strength meter** — animated bar (Weak → Strong) on register form
- 👁 **Show/hide password** — toggle visibility on both forms
- 📋 **Raw JSON viewer** — collapsible raw API response on dashboard
- 🎨 **Role badge** — different color for ADMIN vs USER

## 🔗 API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/api/v1/users/register` | Create new account |
| `POST` | `/api/v1/users/login` | Authenticate user |
| `POST` | `/api/v1/users/logout` | End session |
| `GET`  | `/api/v1/users/current-user` | Get logged-in user details |

> All requests use `credentials: 'include'` so cookies are sent automatically.

## 🚀 Tech Stack

- **HTML5** — Semantic, single-page, three views (login/register/dashboard)
- **Vanilla CSS** — Dark theme, split-panel layout, form validation states
- **Vanilla JavaScript** — ES6+, async/await, cookie-based session handling
- **FreeAPI.app** — [Auth Module](https://api.freeapi.app)

## ⚠️ Important: CORS & Cookies

This app relies on **HTTP-only cookies** set by the API server. For cookies to work correctly:

- **Must be hosted** (not opened as `file://`) — deploy to Netlify, Vercel, or use Live Server in VS Code
- The API at `api.freeapi.app` sets `SameSite=None; Secure` cookies, so your host must be **HTTPS**

## 📂 Project Structure

```
FreeAPI Build an Authentication App/
├── index.html   # Single-page app — login, register, dashboard views
├── style.css    # Full design system — dark split-panel, form states
├── app.js       # Auth logic — API calls, validation, session check
└── README.md    # This file
```

## 🖥️ Running Locally

> **Use VS Code Live Server or deploy — `file://` won't work with cookies!**

```bash
# Option 1: VS Code Live Server (recommended)
# Right-click index.html → Open with Live Server
# Opens at http://127.0.0.1:5500

# Option 2: http-server
npx http-server . -o -p 5500
```

## 👤 Author

**Pratham Bhardwaj**
- Portfolio: [prathamdev.in](https://prathamdev.in)
- LinkedIn: [linkedin.com/in/pratham16](https://www.linkedin.com/in/pratham16)
- Email: Pratham@prathamdev.in

---

*Built with ❤️ as part of ChaiCode Web Dev Cohort 2026*
