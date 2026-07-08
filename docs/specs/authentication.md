# Feature Spec: Authentication

## Feature Overview

Allows users to register, log in, and log out of the application. Authentication is token-based using JWT. Every protected route requires a valid token.

---

## User Stories

- As a new user, I want to create an account so I can start using the app.
- As a returning user, I want to log in with my email and password so I can access my projects.
- As a logged-in user, I want to log out so my session ends securely.
- As an unauthenticated user, I want to be redirected to the login page when I try to access a protected route.

---

## Acceptance Criteria

- [ ] User can register with name, email, and password (min 6 chars)
- [ ] Duplicate email returns a clear error message
- [ ] Successful signup logs the user in immediately (no separate login step)
- [ ] User can log in with correct email + password
- [ ] Wrong credentials show an error; login is not granted
- [ ] Logged-in user can log out; token is cleared
- [ ] After logout, visiting `/dashboard` redirects to `/login`
- [ ] JWT token is stored in localStorage and as a cookie for middleware
- [ ] `GET /api/auth/me` returns current user data

---

## API Endpoints

| Method | Path               | Auth Required | Description              |
|--------|--------------------|---------------|--------------------------|
| POST   | `/api/auth/signup` | No            | Register a new user      |
| POST   | `/api/auth/login`  | No            | Login and get JWT token  |
| GET    | `/api/auth/me`     | Yes           | Get current user info    |

### Request: POST /api/auth/signup
```json
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "password": "password123"
}
```

### Response: 200 OK
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGci...",
    "user": { "id": 1, "name": "Alice Johnson", "email": "alice@example.com" }
  }
}
```

---

## UI States

| State        | Description                                    |
|--------------|------------------------------------------------|
| Idle         | Empty form, submit button enabled              |
| Loading      | Button shows spinner, inputs disabled          |
| Error        | Red alert box with server error message        |
| Success      | Redirect to `/dashboard`                       |
| Unauthenticated | Middleware redirects to `/login?next=/path` |

---

## Edge Cases

- User submits empty form → HTML5 required validation fires
- User submits invalid email format → server returns 400
- User tries to register with an existing email → 409 Conflict
- Token expires → next API call returns 401; redirect to login
- User manually deletes token from localStorage → middleware redirects on next navigation

---

## Test Cases

### Unit (Backend)
- `signup_Success` — saves user, returns token
- `signup_EmailAlreadyExists_ThrowsAppException` — throws CONFLICT
- `login_Success` — returns valid token
- `login_InvalidCredentials_ThrowsAppException` — throws UNAUTHORIZED

### E2E (Playwright)
- `login with valid credentials redirects to dashboard`
- `login with wrong password shows error`
- `signup with new account redirects to dashboard`
- `logout redirects to login page`
- `unauthenticated user is redirected to login`
