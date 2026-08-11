# ============================================================
# TaskFlow — Full MERN Stack CRUD Todo Application
# ============================================================

A **production-quality To-Do application** built with the **MERN Stack**
(MongoDB, Express, React, Node.js), featuring industry-standard security,
JWT authentication, and **extensively commented code** for learning.

## 🏗️ Project Structure

```
CRUDMERNAg/
├── server/                    ← Node.js + Express backend
│   ├── server.js              ← Entry point — start here!
│   ├── config/db.js           ← MongoDB connection
│   ├── models/                ← User & Todo Mongoose schemas
│   ├── middleware/            ← Auth, error handling, rate limiting
│   ├── controllers/           ← Business logic for auth & todos
│   └── routes/                ← API route definitions
│
└── client/                    ← React 18 + Vite frontend
    └── src/
        ├── main.jsx           ← React entry point
        ├── App.jsx            ← Router setup
        ├── context/           ← Global state (Auth + Todos)
        ├── components/        ← Reusable UI components
        ├── pages/             ← Full page components
        └── api/axios.js       ← Configured HTTP client
```

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ installed
- A free [MongoDB Atlas](https://cloud.mongodb.com) account

### Step 1: Set Up the Database
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) and create a free account
2. Create a **free M0 cluster**
3. Go to **Database Access** → Add a user with a password
4. Go to **Network Access** → Add your IP (or `0.0.0.0/0` for all IPs)
5. Go to your cluster → **Connect** → **Connect your application**
6. Copy the connection string (it looks like `mongodb+srv://...`)

### Step 2: Configure Environment Variables
```bash
# In the server directory:
cd server
cp .env.example .env
```
Now open `server/.env` and fill in your values:
```
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/mern-todo
JWT_SECRET=any-long-random-string-at-least-32-characters
```

### Step 3: Start the Backend
```bash
cd server
npm run dev
# Server starts at: http://localhost:5000
# Test it: http://localhost:5000/api/health
```

### Step 4: Start the Frontend
```bash
# Open a NEW terminal tab/window
cd client
npm run dev
# App opens at: http://localhost:5173
```

## 🔒 Security Features

| Feature | Implementation |
|---|---|
| Password hashing | bcryptjs with 12 salt rounds |
| Authentication | JWT stored in HTTP-only cookies |
| XSS prevention | HTTP-only cookies + Helmet.js |
| CSRF prevention | SameSite cookie + CORS restriction |
| Brute force protection | express-rate-limit (10 attempts / 15min) |
| NoSQL injection | express-mongo-sanitize strips operators |
| Input validation | express-validator on all routes |
| HTTP security headers | Helmet.js (14 headers set automatically) |

## 📡 API Reference

### Authentication
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/auth/register` | `{name, email, password}` | Create account |
| POST | `/api/auth/login` | `{email, password}` | Log in |
| POST | `/api/auth/logout` | — | Log out |
| GET | `/api/auth/me` | — | Get current user |

### Todos (all require authentication)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/todos` | Get all todos (supports ?search, ?priority, ?sort, ?completed) |
| POST | `/api/todos` | Create a todo |
| GET | `/api/todos/:id` | Get one todo |
| PUT | `/api/todos/:id` | Update a todo |
| PATCH | `/api/todos/:id/toggle` | Toggle completed |
| DELETE | `/api/todos/:id` | Delete a todo |

## 🛠️ Tech Stack

| | Technology | Purpose |
|---|---|---|
| **Runtime** | Node.js 20 | Server-side JavaScript |
| **Framework** | Express.js 4 | HTTP server & routing |
| **Database** | MongoDB Atlas | NoSQL document storage |
| **ODM** | Mongoose | Schema, validation, models |
| **Auth** | JWT + bcryptjs | Secure stateless auth |
| **Frontend** | React 18 + Vite | SPA with fast HMR |
| **Routing** | React Router v6 | Client-side navigation |
| **HTTP Client** | Axios | API requests with interceptors |
| **Validation** | express-validator | Input sanitization |
| **Security** | Helmet, CORS, rate-limit | HTTP hardening |
| **Notifications** | react-hot-toast | User feedback toasts |

## 📚 Learning Path

Start reading the code in this order to understand the full-stack flow:

1. **`server/server.js`** — How the backend starts, what middleware does
2. **`server/config/db.js`** — How databases connect
3. **`server/models/User.js`** — How schemas and password hashing work
4. **`server/models/Todo.js`** — Data relationships in MongoDB
5. **`server/middleware/authMiddleware.js`** — How JWT authentication works
6. **`server/routes/authRoutes.js`** — How routes and validation are defined
7. **`server/controllers/authController.js`** — Business logic for auth
8. **`server/controllers/todoController.js`** — CRUD operations
9. **`client/src/main.jsx`** — How React apps start
10. **`client/src/context/AuthContext.jsx`** — React Context for global state
11. **`client/src/pages/DashboardPage.jsx`** — How pages compose components

## 💡 Key Concepts Explained

- **REST API**: Architecture style where URLs represent resources and HTTP methods (GET, POST, PUT, DELETE) represent actions
- **JWT**: Tokens containing encoded data, signed with a secret, used for stateless auth
- **Middleware**: Functions that process requests in a pipeline before they reach route handlers
- **Context API**: React's built-in global state management (simpler alternative to Redux for smaller apps)
- **Mongoose Schemas**: Blueprint definitions for your database documents
- **CORS**: Browser security mechanism that restricts cross-origin HTTP requests
- **bcrypt**: Industry-standard algorithm for securely hashing passwords

---

Built with ❤️ for learning full-stack web development.
