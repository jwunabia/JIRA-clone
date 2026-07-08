# Feature Spec: Assignees and Priorities

## Feature Overview

Issues can be assigned to a specific user (assignee) or left unassigned. Each issue also has a priority level (Low, Medium, High) which helps teams triage work.

---

## User Stories

- As a project manager, I want to assign an issue to a team member so they know who owns the work.
- As a developer, I want to see who an issue is assigned to so I know who to talk to.
- As a user, I want to set a priority on an issue so critical bugs get attention first.
- As a user, I want to filter issues by assignee or priority to focus my work.

---

## Acceptance Criteria

- [ ] Assignee is optional; default is `null` (unassigned)
- [ ] Assignee is chosen from a dropdown of all registered users
- [ ] "Unassigned" option is available in the dropdown
- [ ] Priority options: `LOW`, `MEDIUM` (default), `HIGH`
- [ ] Priority badge uses color coding: gray (Low), yellow (Medium), red (High)
- [ ] Assignee can be set when creating an issue
- [ ] Assignee can be updated via the edit form
- [ ] Search API accepts `?assigneeId=` and `?priority=` query params
- [ ] `GET /api/users` returns all users for populating assignee dropdowns

---

## API Endpoints

| Method | Path          | Auth Required | Description      |
|--------|---------------|---------------|------------------|
| GET    | `/api/users`  | Yes           | List all users   |

### Response: 200 OK
```json
{
  "success": true,
  "message": "Users retrieved",
  "data": [
    { "id": 1, "name": "Alice Johnson", "email": "alice@example.com" },
    { "id": 2, "name": "Bob Smith", "email": "bob@example.com" }
  ]
}
```

### Issue with assignee
```json
{
  "id": 1,
  "title": "Fix login bug",
  "priority": "HIGH",
  "assignee": { "id": 2, "name": "Bob Smith", "email": "bob@example.com" }
}
```

---

## UI States

| Priority | Badge Color                   |
|----------|-------------------------------|
| LOW      | Gray (`bg-gray-100`)          |
| MEDIUM   | Yellow (`bg-yellow-100`)      |
| HIGH     | Red (`bg-red-100`)            |

| Assignee State | Display Text     |
|----------------|------------------|
| Assigned       | User's full name |
| Unassigned     | "Unassigned"     |

---

## Edge Cases

- Assigning to a non-existent user ID → 404 Assignee not found
- Removing assignee (set to `null`) via update → allowed (issue becomes unassigned)
- Very long user name → UI truncates gracefully
- User with no issues assigned → still appears in the dropdown

---

## Test Cases

### Unit (Backend)
- Assignee resolution in `createIssue_Success` — verifies assignee is loaded correctly
- Filtering in `searchIssues` with assigneeId parameter

### E2E (Playwright)
- Create issue flow includes assignee dropdown (implicitly tested in `create a new issue`)
- Edit issue flow allows changing assignee (implicitly tested via EditIssueForm)
