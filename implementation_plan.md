# Full MERN Stack To-Do Application — Implementation Plan

## Overview

A fully functional, industry-standard CRUD To-Do application built with the **MERN Stack**:
- **M**ongoDB — NoSQL database to store data
- **E**xpress.js — Backend web framework for Node.js
- **R**eact.js — Frontend UI library
- **N**ode.js — JavaScript runtime for the server

Every file will be **extensively commented** to teach full-stack development from the ground up.

---

## Architecture Diagram

```
┌─────────────────────────────────────────────┐
│              BROWSER (Client)               │
│                                             │
│  React Frontend (Vite + React 18)           │
│  ├── pages/          (Login, Register, App) │
│  ├── components/     (TodoCard, Form, etc.) │
│  ├── context/        (Auth + Todo state)    │
│  └── api/            (Axios HTTP client)    │
└──────────────┬──────────────────────────────┘
               │  HTTP Requests (REST API)
               ▼
┌─────────────────────────────────────────────┐
│         Node.js + Express Backend           │
│                                             │
│  ├── routes/         (auth, todos)          │
│  ├── controllers/    (business logic)       │
│  ├── middleware/     (auth, error, rate)    │
│  ├── models/         (User, Todo schemas)   │
│  └── config/         (db connection)        │
└──────────────┬──────────────────────────────┘
               │  Mongoose ODM
               ▼
┌─────────────────────────────────────────────┐
│          MongoDB Atlas (Cloud DB)           │
└─────────────────────────────────────────────┘
```

---

## Features

### Security & Auth (Industry Standard)
- **JWT (JSON Web Tokens)** for stateless authentication
- **HTTP-only cookies** to prevent XSS token theft
- **bcryptjs** for password hashing (salted, 12 rounds)
- **helmet.js** for HTTP security headers
- **express-rate-limit** to prevent brute-force attacks
- **cors** configured for specific origin only
- **express-validator** for input sanitization & validation
- **mongoSanitize** to prevent NoSQL injection
- **Refresh token** rotation for secure, long-lived sessions

### CRUD Operations
- **Create** — Add new todos with title, description, priority, due date
- **Read** — Fetch all todos for the authenticated user
- **Update** — Edit todo fields; toggle complete/incomplete
- **Delete** — Remove a todo

### UX Features
- Filter todos by: All / Active / Completed
- Sort by: Date, Priority, Alphabetical
- Search bar
- Priority levels: Low / Medium / High / Urgent
- Due date with overdue warning
- Dark mode toggle (persisted in localStorage)
- Progress bar (% of todos completed)
- Responsive design (mobile-first)

---

## Project Structure

```
CRUDMERNAg/
├── server/                    ← Express + Node.js backend
│   ├── package.json
│   ├── .env                   ← Environment secrets (gitignored)
│   ├── .env.example           ← Template for .env
│   ├── server.js              ← Entry point
│   ├── config/
│   │   └── db.js              ← MongoDB connection
│   ├── models/
│   │   ├── User.js            ← User schema
│   │   └── Todo.js            ← Todo schema
│   ├── middleware/
│   │   ├── authMiddleware.js  ← JWT verification
│   │   ├── errorMiddleware.js ← Global error handler
│   │   └── rateLimiter.js     ← Brute-force protection
│   ├── controllers/
│   │   ├── authController.js  ← Register/Login/Logout/Me
│   │   └── todoController.js  ← CRUD operations
│   └── routes/
│       ├── authRoutes.js      ← /api/auth/*
│       └── todoRoutes.js      ← /api/todos/*
│
└── client/                    ← React frontend (Vite)
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.jsx           ← React entry point
        ├── App.jsx            ← Router setup
        ├── index.css          ← Global styles + design system
        ├── api/
        │   └── axios.js       ← Configured Axios instance
        ├── context/
        │   ├── AuthContext.jsx ← Auth state (user, login, logout)
        │   └── TodoContext.jsx ← Todo state management
        ├── components/
        │   ├── Navbar.jsx
        │   ├── TodoCard.jsx
        │   ├── TodoForm.jsx
        │   ├── FilterBar.jsx
        │   ├── ProgressBar.jsx
        │   ├── PrivateRoute.jsx
        │   └── Loader.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            └── DashboardPage.jsx
```

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Runtime | Node.js 20 | Server-side JavaScript |
| Framework | Express.js 4 | HTTP routing & middleware |
| Database | MongoDB Atlas | Document storage |
| ODM | Mongoose | MongoDB schema/models |
| Auth | JWT + bcryptjs | Secure authentication |
| Frontend | React 18 + Vite | UI framework |
| HTTP Client | Axios | API requests |
| Routing | React Router v6 | SPA navigation |
| Validation | express-validator | Input sanitization |
| Security | helmet, cors, rate-limit | HTTP hardening |

---

## API Endpoints

### Auth Routes `/api/auth`
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | `/register` | No | Create a new account |
| POST | `/login` | No | Log in, receive JWT cookie |
| POST | `/logout` | Yes | Clear auth cookie |
| GET | `/me` | Yes | Get current user profile |

### Todo Routes `/api/todos`
| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| GET | `/` | Yes | Get all todos for user |
| POST | `/` | Yes | Create a new todo |
| GET | `/:id` | Yes | Get a single todo |
| PUT | `/:id` | Yes | Update a todo |
| PATCH | `/:id/toggle` | Yes | Toggle completed status |
| DELETE | `/:id` | Yes | Delete a todo |

---

## Implementation Phases

1. **Phase 1**: Scaffold project structure, install all dependencies
2. **Phase 2**: Backend — models, config, middleware, controllers, routes
3. **Phase 3**: Frontend — Vite setup, design system, components, pages, context
4. **Phase 4**: Connect frontend to backend (Axios, proxy)
5. **Phase 5**: Final polish, error handling, README

---

## Verification Plan

### Automated
- Start backend: `npm run dev` in `/server`
- Start frontend: `npm run dev` in `/client`
- Test all API endpoints via browser + UI

### Manual
- Register a new user → should redirect to dashboard
- Create todos → should appear in list
- Edit / toggle / delete → changes should persist on refresh
- Log out → protected routes should redirect to login
- Log in again → user's todos should still be there
