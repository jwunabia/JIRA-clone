# Feature Spec: Issue Status Workflow

## Feature Overview

Issues move through a linear workflow: **To Do → In Progress → Done**. Status can be changed at any time (no strict linear enforcement). The current status is always visible on both the list and detail views.

---

## User Stories

- As a developer, I want to move an issue to "In Progress" when I start working on it.
- As a developer, I want to mark an issue as "Done" when I finish.
- As a project manager, I want to revert an issue to "To Do" if it needs more work.
- As a user, I want to see clearly which status an issue is in at a glance.

---

## Acceptance Criteria

- [ ] Status can be changed via three buttons on the issue detail page: "To Do", "In Progress", "Done"
- [ ] The button matching the current status is disabled (visual cue)
- [ ] Status change calls `PATCH /api/issues/{id}/status` with `{ "status": "IN_PROGRESS" }`
- [ ] After status change, the status badge on the page updates immediately (no full reload)
- [ ] Status badge uses distinct colors: gray (To Do), blue (In Progress), green (Done)
- [ ] Status is also shown in the issue list row within a project
- [ ] Status can be changed via the edit issue form as well

---

## API Endpoints

| Method | Path                      | Auth Required | Description       |
|--------|---------------------------|---------------|-------------------|
| PATCH  | `/api/issues/{id}/status` | Yes           | Update status     |

### Request body
```json
{ "status": "IN_PROGRESS" }
```

### Response: 200 OK
```json
{
  "success": true,
  "message": "Status updated",
  "data": {
    "id": 1,
    "status": "IN_PROGRESS",
    ...
  }
}
```

---

## UI States

| Status      | Badge Color                    | Button State     |
|-------------|--------------------------------|------------------|
| TO_DO       | Gray (`bg-gray-100`)           | To Do disabled   |
| IN_PROGRESS | Blue (`bg-blue-100`)           | In Progress disabled |
| DONE        | Green (`bg-green-100`)         | Done disabled    |

---

## Edge Cases

- Changing to the current status — button is disabled so this can't happen from UI; API handles it gracefully (updates with same value, no error)
- Invalid status value sent via API (e.g., `"REVIEW"`) → 400 Bad Request from Spring's enum deserialization
- Status update on a non-existent issue → 404
- Concurrent status updates — last write wins (no optimistic locking in this version)

---

## Test Cases

### Unit (Backend)
- `updateStatus_ChangesStatus` — verifies status is changed and saved

### E2E (Playwright)
- `can move issue to In Progress`
- `can move issue to Done`
- `current status button is disabled`
- `status changes are reflected on project page`
