# Feature Spec: Issues / Tickets

## Feature Overview

Issues are the core work items in a project. Each issue has a title, description, status, priority, reporter, and optional assignee. Issues belong to a single project.

---

## User Stories

- As a user, I want to create an issue in a project so I can track a piece of work.
- As a user, I want to view issue details including description, assignee, and comments.
- As a user, I want to edit an issue's title, description, priority, and assignee.
- As a user, I want to delete an issue that is no longer needed.
- As a user, I want to see all issues for a project in a list.

---

## Acceptance Criteria

- [ ] Issue requires a title (3-200 chars) and a project ID
- [ ] Issue has a status: `TO_DO` (default), `IN_PROGRESS`, or `DONE`
- [ ] Issue has a priority: `LOW`, `MEDIUM` (default), or `HIGH`
- [ ] Reporter is automatically set to the logged-in user
- [ ] Assignee is optional; can be set or left unassigned
- [ ] Issues list is ordered newest first
- [ ] Issue detail page shows all fields including comment count
- [ ] Any field can be updated via PUT (partial updates supported)
- [ ] Delete shows a confirmation dialog before removing permanently

---

## API Endpoints

| Method | Path                     | Auth Required | Description             |
|--------|--------------------------|---------------|-------------------------|
| POST   | `/api/issues`            | Yes           | Create issue            |
| GET    | `/api/issues?projectId=` | Yes           | List issues by project  |
| GET    | `/api/issues/{id}`       | Yes           | Get single issue        |
| PUT    | `/api/issues/{id}`       | Yes           | Update issue            |
| PATCH  | `/api/issues/{id}/status`| Yes           | Update status only      |
| DELETE | `/api/issues/{id}`       | Yes           | Delete issue            |
| GET    | `/api/issues/search`     | Yes           | Search + filter issues  |

### Request: POST /api/issues
```json
{
  "title": "Fix login form validation",
  "description": "Email field doesn't validate on Safari",
  "projectId": 1,
  "priority": "HIGH",
  "assigneeId": 2
}
```

### Response: 201 Created
```json
{
  "success": true,
  "message": "Issue created",
  "data": {
    "id": 5,
    "title": "Fix login form validation",
    "status": "TO_DO",
    "priority": "HIGH",
    "projectKey": "WEB",
    "reporter": { "id": 1, "name": "Alice Johnson" },
    "assignee":  { "id": 2, "name": "Bob Smith" },
    "commentCount": 0
  }
}
```

---

## UI States

| State         | Description                                  |
|---------------|----------------------------------------------|
| Loading        | Spinner while fetching issue list            |
| Empty          | "No issues found" with create button         |
| Issue row      | Title, priority badge, status badge, comment count |
| Create modal   | Form with title, description, priority, assignee |
| Edit modal     | Pre-filled form with all current values      |
| Delete confirm | Browser confirm dialog before deletion       |

---

## Edge Cases

- Creating an issue with a non-existent `projectId` → 404
- Creating an issue with a non-existent `assigneeId` → 404
- Updating a non-existent issue → 404
- Deleting an issue that has comments → comments are cascade-deleted
- Empty description → allowed (optional field)
- Very long title (>200 chars) → rejected with 400

---

## Test Cases

### Unit (Backend)
- `createIssue_Success`
- `createIssue_ProjectNotFound_ThrowsNotFound`
- `updateStatus_ChangesStatus`
- `deleteIssue_DeletesSuccessfully`
- `deleteIssue_NotFound_ThrowsAppException`
- `getIssuesByProject_ProjectNotFound_Throws`
- `getIssuesByProject_ReturnsIssues`

### E2E (Playwright)
- `create a new issue in a project`
- `navigates to issue detail page`
- `creates an issue with the minimum required fields`
