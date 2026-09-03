⚠️ Failed to render Mermaid diagram: Parse error on line 21# Visual Data Workflow: MERN Stack Application

This document provides a step-by-step visualization and breakdown of how data flows between the client (React) and server (Express/MongoDB) in your application.

---

## 🏗️ Overall Architecture

Before looking at specific workflows, here is how the parts of your application interact:

```mermaid
graph TD
    subgraph Client ["Client: React Single Page App"]
        UI["React Components / UI Pages"]
        Context["AuthContext / State Management"]
        Axios["Axios HTTP Client"]
    end

    subgraph Server ["Server: Express Node.js App"]
        Router["Express Router"]
        MW["Middlewares: Auth, Rate Limit, validation"]
        Controller["Controllers: Business Logic"]
    end

    subgraph Database ["Database: MongoDB"]
        Mongoose["Mongoose Models"]
        DB[("MongoDB Database")]
    end

    UI -->|"1. Triggers Action"| Context
    Context -->|"2. HTTP Request"| Axios
    Axios -->|"3. Over the Web - REST API"| Router
    Router -->|"4. Runs Middlewares"| MW
    MW -->|"5. Calls Handler"| Controller
    Controller -->|"6. Queries"| Mongoose
    Mongoose -->|"7. Read/Write"| DB
    DB -->|"8. Returns Data"| Mongoose
    Mongoose -->|"9. Returns Doc"| Controller
    Controller -->|"10. HTTP Response + Cookie"| Axios
    Axios -->|"11. Resolves Promise"| Context
    Context -->|"12. Set State / Re-render"| UI
```

---

## 1. Registering a New User

When a user fills out the registration form and clicks "Sign Up".

```mermaid
sequenceDiagram
    autonumber
    actor User as "User Browser"
    participant Page as "RegisterPage"
    participant Context as "AuthContext"
    participant Axios as "Axios Client"
    participant Router as "Express Router"
    participant Validate as "Validator MW"
    participant Controller as "AuthController"
    participant Model as "User Model"
    participant DB as "MongoDB"

    User->>Page: Fill form & click "Sign Up"
    Page->>Context: register(name, email, password)
    Context->>Axios: api.post('/auth/register', { name, email, password })
    Axios->>Router: POST /api/auth/register (JSON Payload)
    Router->>Validate: Run validator & rate-limiter rules
    alt Validation Fails (e.g., weak password)
        Validate-->>Axios: 400 Bad Request (Error messages)
        Axios-->>Context: Rejects Promise
        Context-->>Page: Displays toast validation error
    else Validation Passes
        Validate->>Controller: register()
        Controller->>Model: Check if email exists
        Model->>DB: findOne({ email })
        DB-->>Model: null (Doesn't exist)
        Controller->>Model: New User(data) & hash password (bcrypt)
        Controller->>Model: Save user
        Model->>DB: Insert document
        DB-->>Model: Created user document
        Controller->>Controller: Generate JWT (JSON Web Token)
        Controller-->>Axios: 201 Created (Sends User JSON + HTTP-Only Cookie with JWT)
        Axios-->>Context: Resolves Promise (User object)
        Context->>Context: setUser(res.data.user)
        Context-->>Page: Fires React Toast success & Redirects to Dashboard
    end
```

### File and Code References for Registration

1. **Client UI Action**: The user submits the form in [`RegisterPage.jsx`](file:///c:/Users/UC/Desktop/CRUDMERNAg/client/src/pages/RegisterPage.jsx) or similar.
2. **Context Trigger**: Calls `register(name, email, password)` defined in [`AuthContext.jsx`](file:///c:/Users/UC/Desktop/CRUDMERNAg/client/src/context/AuthContext.jsx#L100-L105).
3. **HTTP Client Request**: Axios sends a `POST` request to `/auth/register` (using the base URL config from your Axios instance).
4. **Server Routing & Validation**: The request hits [`authRoutes.js`](file:///c:/Users/UC/Desktop/CRUDMERNAg/server/routes/authRoutes.js#L39-L62), runs the validations (checking name, email format, and password length), and checks the `authLimiter` middleware.
5. **Controller Logic**: The logic executes `register()` inside your authentication controller. It hashes the password, saves the user to [`User.js`](file:///c:/Users/UC/Desktop/CRUDMERNAg/server/models/User.js) model, signs a JWT token, sets it as an HTTP-only cookie, and responds with the user JSON.
6. **State Sync**: React receives the user object, updates the `user` state inside `AuthContext`, and renders the authenticated layout.

---

## 2. Logging In

When a returning user inputs their credentials and logs in.

```mermaid
sequenceDiagram
    autonumber
    actor User as "User Browser"
    participant Page as "LoginPage"
    participant Context as "AuthContext"
    participant Axios as "Axios Client"
    participant Router as "Express Router"
    participant Controller as "AuthController"
    participant Model as "User Model"
    participant DB as "MongoDB"

    User->>Page: Enter credentials & submit
    Page->>Context: login(email, password)
    Context->>Axios: api.post('/auth/login', { email, password })
    Axios->>Router: POST /api/auth/login
    Router->>Controller: login()
    Controller->>Model: Find user by email
    Model->>DB: findOne({ email })
    DB-->>Model: User Document (including hashed password)
    alt Email not found OR Password check fails (bcrypt.compare)
        Controller-->>Axios: 401 Unauthorized (Invalid credentials)
        Axios-->>Context: Throw error
        Context-->>Page: toast.error("Invalid credentials")
    else Success
        Controller->>Controller: Generate JWT Token
        Controller-->>Axios: 200 OK + HTTP-Only Cookie (JWT) + User JSON Data
        Axios-->>Context: Resolves Promise
        Context->>Context: setUser(res.data.user)
        Context-->>Page: toast.success("Welcome back!") & Redirects to Dashboard
    end
```

### File and Code References for Login

1. **Client Action**: Submits login form.
2. **Context Trigger**: Calls `login(email, password)` defined in [`AuthContext.jsx`](file:///c:/Users/UC/Desktop/CRUDMERNAg/client/src/context/AuthContext.jsx#L89-L95).
3. **Server Entry**: Matches routing in [`authRoutes.js`](file:///c:/Users/UC/Desktop/CRUDMERNAg/server/routes/authRoutes.js#L67-L80).
4. **Controller Processing**: Executes `login` controller function. Compares credentials using `bcrypt.compare()`.
5. **Session Cookie**: If correct, server signs a JWT and attaches it to the response header: `Set-Cookie: token=YOUR_JWT_HERE; HttpOnly; Secure; ...`.
6. **Client Sync**: Sets the global user state so headers and UI components update automatically to show user-specific content.

---

## 3. Logging Out

When a user clicks "Log Out", destroying the session.

```mermaid
sequenceDiagram
    autonumber
    actor User as "User Browser"
    participant Nav as "Navbar/Dashboard"
    participant Context as "AuthContext"
    participant Axios as "Axios Client"
    participant Router as "Express Router"
    participant MW as "AuthMiddleware"
    participant Controller as "AuthController"

    User->>Nav: Click "Logout"
    Nav->>Context: logout()
    Context->>Axios: api.post('/auth/logout')
    Axios->>Router: POST /api/auth/logout (Includes JWT Cookie automatically)
    Router->>MW: protect (verifies cookie)
    alt Token expired / invalid
        MW-->>Axios: 401 Unauthorized
    else Token valid
        MW->>Controller: logout()
        Controller->>Controller: Clear cookie (Set expired token cookie)
        Controller-->>Axios: 200 OK (Empty token cookie)
    end
    Axios-->>Context: Resolves Promise
    Context->>Context: setUser(null)
    Context-->>Nav: toast.success("Logged out") & redirects to Landing/Login
```

### File and Code References for Logout

1. **Context Trigger**: Calls `logout()` defined in [`AuthContext.jsx`](file:///c:/Users/UC/Desktop/CRUDMERNAg/client/src/context/AuthContext.jsx#L110-L114).
2. **Server Middleware**: The route `/auth/logout` in [`authRoutes.js`](file:///c:/Users/UC/Desktop/CRUDMERNAg/server/routes/authRoutes.js#L87) has `protect` middleware first, which extracts the cookie, validates it, and mounts `req.user`.
3. **Cookie Destruction**: The controller sets the cookie's expiration date to the past, forcing the client browser to immediately discard the cookie.
4. **Local Cleanup**: React sets the user state to `null`, clearing any sensitive cached user details and redirecting to the login route.

---

## 4. Fetching Data (e.g., GET Todos)

Once authenticated, how does the frontend fetch items securely?

```mermaid
sequenceDiagram
    autonumber
    actor User as "Authenticated User"
    participant Dash as "DashboardPage"
    participant Axios as "Axios Client (with credentials)"
    participant Router as "Express Router"
    participant MW as "AuthMiddleware"
    participant Controller as "TodoController"
    participant Model as "Todo Model"
    participant DB as "MongoDB"

    User->>Dash: Loads Dashboard
    Dash->>Axios: api.get('/todos')
    Note over Axios, Router: Browser automatically attaches the HTTP-only JWT Cookie!
    Axios->>Router: GET /api/todos
    Router->>MW: protect (verify cookie)
    alt Cookie missing or corrupted
        MW-->>Axios: 401 Unauthorized
        Axios->>Dash: Handles authentication error (redirects to Login)
    else Cookie valid
        MW->>MW: Decodes JWT, finds user ID & mounts req.user = user
        MW->>Controller: getTodos(req, res)
        Controller->>Model: Find all todos where user = req.user.id
        Model->>DB: find({ user: req.user.id })
        DB-->>Model: Array of Todo documents
        Controller-->>Axios: 200 OK (JSON array of todos)
        Axios-->>Dash: Sets component state `setTodos(res.data.todos)`
        Dash-->>User: Renders todos list dynamically
    end
```

### File and Code References for Fetching Data

1. **Client Component**: [`DashboardPage.jsx`](file:///c:/Users/UC/Desktop/CRUDMERNAg/client/src/pages/DashboardPage.jsx) uses a `useEffect` or button handler to fetch data.
2. **Axios Automatic Handling**: Because `withCredentials: true` is configured in Axios, the browser sends the HTTP-Only cookie automatically behind the scenes. Javascript cannot read the token directly, ensuring cross-site scripting (XSS) safety.
3. **Route & Middleware Validation**: Matches `/` GET endpoint in [`todoRoutes.js`](file:///c:/Users/UC/Desktop/CRUDMERNAg/server/routes/todoRoutes.js#L64). Runs `protect` middleware to decrypt the cookie and locate the logged-in user.
4. **Data Isolation**: Inside [`todoController.js`](file:///c:/Users/UC/Desktop/CRUDMERNAg/server/controllers/todoController.js), the query specifically searches for `user: req.user.id` to guarantee that one user cannot see or modify another user's todo records.
5. **Rendering**: The component receives the array, updates state, and React handles the updates.
