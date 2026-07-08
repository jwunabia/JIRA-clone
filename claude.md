# Jira-Like Project Management App

## Project Overview

A full-stack project management application inspired by Jira. Teams can create projects, track issues, assign work, and manage progress through a simple workflow (To Do → In Progress → Done).

**Live stack:**
- Frontend: Next.js 14 (App Router), TypeScript, Tailwind CSS
- Backend: Spring Boot 3, Java 21, PostgreSQL

---

## Architecture Summary

```
jira-clone/
├── frontend/       ← Next.js app (runs on :3000)
├── backend/        ← Spring Boot app (runs on :8080)
└── docs/specs/     ← Feature spec markdown files
```

### Backend Layers

```
Controller → Service → Repository → Database
```

- **Controller**: Handles HTTP requests, validates input, returns responses
- **Service**: Contains business logic (rules, calculations)
- **Repository**: Talks to the database using Spring Data JPA
- **DTOs**: Data Transfer Objects — shapes data going in/out of the API

### Frontend Structure

```
app/
├── (auth)/         ← login, signup pages (no sidebar)
├── (app)/          ← protected pages with sidebar layout
│   ├── dashboard/
│   ├── projects/
│   └── issues/
components/         ← reusable UI pieces
lib/                ← API client, utilities
contexts/           ← React context (auth state)
```

---

## Coding Conventions

### Backend (Java)

- Class names: `PascalCase` (e.g., `IssueService`)
- Method names: `camelCase` (e.g., `createIssue`)
- Packages: `lowercase` (e.g., `com.jiraclone.backend`)
- Always use constructor injection (not field injection with `@Autowired`)
- DTOs end in `Request` (input) or `Response` (output)
- Every controller method returns `ResponseEntity<ApiResponse<T>>`
- Services throw custom exceptions; controllers don't catch them (global handler does)

### Frontend (TypeScript)

- Components: `PascalCase` files (e.g., `IssueCard.tsx`)
- Hooks: `camelCase` starting with `use` (e.g., `useAuth`)
- API functions: `camelCase` in `lib/api/` files
- Always type your props with an `interface`
- Use `'use client'` only when you need browser APIs or state
- Prefer `async/await` over `.then()` chains

---

## Testing Strategy

### Backend (JUnit 5 + Mockito)

- Unit tests: test service logic in isolation using `@Mock` for repos
- Controller tests: use `@WebMvcTest` + `MockMvc` to test HTTP layer
- Run: `./mvnw test` inside `/backend`

### Frontend (Playwright)

- E2E tests cover key user flows (login, create project, create issue, etc.)
- Tests live in `frontend/tests/`
- Run: `npx playwright test` inside `/frontend`

---

## How to Run

### Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 20+
- PostgreSQL 15+ (or use Docker)

### Backend

```bash
cd backend
cp src/main/resources/application.properties.example src/main/resources/application.properties
# Edit application.properties with your DB credentials
./mvnw spring-boot:run
```

Backend runs at: http://localhost:8080

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Frontend runs at: http://localhost:3000

### Run Tests

```bash
# Backend tests
cd backend && ./mvnw test

# Frontend E2E tests (make sure both FE and BE are running)
cd frontend && npx playwright test
```

---

## Adding a New Feature — Checklist

Follow this checklist every time you add a feature:

1. [ ] Write a spec file at `docs/specs/{feature-name}.md`
2. [ ] Add entity/model if needed (backend)
3. [ ] Add repository interface
4. [ ] Add request/response DTOs with validation annotations
5. [ ] Write the service with business logic
6. [ ] Write the controller with proper HTTP methods
7. [ ] Add security rules if needed (e.g., who can access this?)
8. [ ] Write JUnit tests for service and controller
9. [ ] Add API function in `frontend/lib/api/`
10. [ ] Create UI component(s)
11. [ ] Wire up the page in `frontend/app/`
12. [ ] Add Playwright test for the happy path
13. [ ] Update this `claude.md` if the architecture changes
