# Feature Spec: Projects

## Feature Overview

Projects are the top-level containers for issues. Each project has a unique key (e.g., "WEB"), a name, and an owner. Projects can be active or archived.

---

## User Stories

- As a user, I want to create a project so I can organize issues under it.
- As a user, I want to list all projects so I can navigate to them quickly.
- As a user, I want to update a project's name or description.
- As a user, I want to archive a project when it's no longer active (without deleting it).

---

## Acceptance Criteria

- [ ] User can create a project with a name, unique key (2-10 uppercase letters), and optional description
- [ ] Project key must be globally unique — duplicate key shows a clear error
- [ ] All projects appear on `/projects` page ordered by newest first
- [ ] Clicking a project card navigates to `/projects/{id}`
- [ ] Project detail page shows the issue list
- [ ] User can update name, description, or status via PUT `/api/projects/{id}`
- [ ] User can archive a project via PATCH `/api/projects/{id}/archive`
- [ ] Archived projects show an "Archived" badge and hide the "+ New Issue" button

---

## API Endpoints

| Method | Path                          | Auth Required | Description          |
|--------|-------------------------------|---------------|----------------------|
| POST   | `/api/projects`               | Yes           | Create project       |
| GET    | `/api/projects`               | Yes           | List all projects    |
| GET    | `/api/projects/{id}`          | Yes           | Get single project   |
| PUT    | `/api/projects/{id}`          | Yes           | Update project       |
| PATCH  | `/api/projects/{id}/archive`  | Yes           | Archive project      |

### Request: POST /api/projects
```json
{
  "name": "Website Redesign",
  "key": "WEB",
  "description": "Modernize company website"
}
```

### Response: 201 Created
```json
{
  "success": true,
  "message": "Project created",
  "data": {
    "id": 1,
    "name": "Website Redesign",
    "key": "WEB",
    "status": "ACTIVE",
    "issueCount": 0,
    "owner": { "id": 1, "name": "Alice Johnson" }
  }
}
```

---

## UI States

| State          | Description                                        |
|----------------|----------------------------------------------------|
| Loading        | Spinner while fetching projects list               |
| Empty          | "No projects yet" with create button               |
| List view      | Grid of project cards with key, name, issue count  |
| Create modal   | Form with name, key, description fields            |
| Validation error | Inline error for duplicate key or invalid format |
| Archived badge | Shows on project card and detail page              |

---

## Edge Cases

- Project key with lowercase letters → rejected (pattern `^[A-Z]{2,10}$`)
- Project key less than 2 characters → rejected
- Updating a project with no changes → no error, same data returned
- Archiving an already-archived project → idempotent (no error)
- Project with 0 issues → shows "0 issues"

---

## Test Cases

### Unit (Backend)
- `createProject_Success` — saves project, returns response
- `createProject_DuplicateKey_ThrowsConflict` — throws CONFLICT
- `getAllProjects_ReturnsList` — returns correct list
- `getProject_NotFound_ThrowsNotFound` — throws NOT_FOUND
- `updateProject_PartialUpdate_OnlyChangesProvidedFields`
- `archiveProject_SetsStatusToArchived`

### E2E (Playwright)
- `create a new project`
- `clicking a project navigates to its detail page`
- `duplicate project key shows error`
