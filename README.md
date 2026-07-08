# Jira-Like Project Management App

A full-stack project management tool built with Next.js and Spring Boot.

## Features

- 🔐 User authentication (signup/login/logout)
- 📁 Project management (create, update, archive)
- 🎫 Issue tracking (create, edit, delete, assign)
- 🔄 Workflow: To Do → In Progress → Done
- 💬 Comments on issues
- 📊 Dashboard with summary stats
- 🔍 Search and filter issues

## Quick Start

### Prerequisites

- Java 21+
- Maven 3.9+
- Node.js 20+
- PostgreSQL 15+

### Setup

1. **Clone and navigate to the project**

```bash
git clone <repo-url>
cd jira-clone
```

2. **Setup Backend**

```bash
cd backend
cp src/main/resources/application.properties.example src/main/resources/application.properties
# Edit application.properties with your PostgreSQL credentials
./mvnw spring-boot:run
```

Backend runs at http://localhost:8080

3. **Setup Frontend**

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Frontend runs at http://localhost:3000

### Run Tests

```bash
# Backend tests
cd backend
./mvnw test

# Frontend E2E tests (make sure backend and frontend are running)
cd frontend
npx playwright install --with-deps chromium
npx playwright test
```

## Documentation

- See `claude.md` for architecture and coding conventions
- See `docs/specs/` for feature specifications

## Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Playwright (E2E tests)

**Backend:**
- Spring Boot 3
- Java 21
- Spring Security + JWT
- PostgreSQL
- JUnit 5 + Mockito

## What to Learn Next (for Junior Developers)

1. **Spring Boot Basics**: Understand the layered architecture (Controller → Service → Repository)
2. **JPA & Hibernate**: Learn how entities map to database tables
3. **JWT Authentication**: Understand token-based authentication flow
4. **React Server Components**: Next.js App Router uses these by default
5. **TypeScript**: Learn types, interfaces, and generics
6. **Testing**: Write unit tests (JUnit) and E2E tests (Playwright)
7. **REST API Design**: Learn HTTP methods, status codes, and resource naming

## License

MIT
