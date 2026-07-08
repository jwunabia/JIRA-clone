# Jira Clone — Setup and Run Guide

---

## Option A: Docker (Recommended — zero local setup)

### Prerequisites

Just one install needed:

- **Docker Desktop for Windows** — https://www.docker.com/products/docker-desktop/
  - Download, install, and **start Docker Desktop**
  - Wait for the whale icon in the taskbar to stop animating (engine is ready)
  - Verify: open a terminal and run `docker --version`

### Run the entire app with one command

```cmd
docker compose up --build
```

That's it. Docker will:
1. Download Java 21 + Maven inside a container and compile the backend
2. Download Node 20 inside a container and build the frontend
3. Start both services

**First run takes 3–5 minutes** (downloading base images + dependencies).
Subsequent runs are fast — cached layers are reused.

### Open the app

- Frontend: **http://localhost:3000**
- Backend API: **http://localhost:8080**
- H2 database console: **http://localhost:8080/h2-console**
  - JDBC URL: `jdbc:h2:mem:jiraclone`  Username: `sa`  Password: *(blank)*

**Demo accounts** (all passwords: `password`):

| Email | Name |
|-------|------|
| alice@example.com | Alice Johnson |
| bob@example.com | Bob Smith |
| charlie@example.com | Charlie Davis |

### Useful Docker commands

```cmd
# Start (after first build)
docker compose up

# Start in background (detached)
docker compose up -d

# Stop containers
docker compose down

# Rebuild after code changes
docker compose up --build

# View backend logs
docker compose logs backend

# View frontend logs
docker compose logs frontend

# View live logs from both
docker compose logs -f
```

---

## Option B: Run Locally (No Docker)

Requires Java 21 and Node.js 20 installed.

**Terminal 1 — Backend:**
```cmd
cd backend
mvnw.cmd spring-boot:run
```

**Terminal 2 — Frontend:**
```cmd
cd frontend
npm install
npm run dev
```

---

## Project Structure

```
jira-clone/
├── docker-compose.yml              Runs both services together
├── backend/
│   ├── Dockerfile                  Java 21 multi-stage build
│   └── src/...                     Spring Boot source
└── frontend/
    ├── Dockerfile                  Node 20 multi-stage build
    └── ...                         Next.js source
```

---

## Troubleshooting

**`docker compose` not found**
- Make sure Docker Desktop is installed AND running (check taskbar icon)
- Try restarting your terminal after installation

**Port 8080 or 3000 already in use**
- Edit `docker-compose.yml` and change the left side of the port mapping:
  ```yaml
  ports:
    - "8081:8080"   # backend now at localhost:8081
    - "3001:3000"   # frontend now at localhost:3001
  ```

**Frontend shows "Failed to fetch" errors**
- The backend container may still be starting up — wait ~30 seconds and refresh

**Want to start fresh (wipe all data)**
- H2 is in-memory, so data already resets every time containers restart
- To fully reset: `docker compose down` then `docker compose up --build`
