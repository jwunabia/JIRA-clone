# Feature Spec: Search and Filter Issues

## Feature Overview

Users can search and filter issues within a project by keyword, status, and priority. Filters apply in combination (AND logic). Reset clears all filters and reloads the full list.

---

## User Stories

- As a user, I want to search issues by keyword in the title so I can find specific issues fast.
- As a user, I want to filter by status so I can see only "In Progress" issues.
- As a user, I want to filter by priority so I can focus on high-priority work.
- As a user, I want to reset filters and see all issues again.
- As a user, combining filters should narrow results (not expand them).

---

## Acceptance Criteria

- [ ] Keyword search is case-insensitive and matches partial title text
- [ ] Status filter options: All, To Do, In Progress, Done
- [ ] Priority filter options: All, Low, Medium, High
- [ ] Filters combine with AND logic (all conditions must match)
- [ ] Empty filter fields mean "no filter applied" for that field
- [ ] "Reset" button clears all filters and reloads the full issue list
- [ ] Filter bar is shown on the project detail page
- [ ] Search is triggered on form submit (not on each keystroke)

---

## API Endpoints

| Method | Path                | Auth Required | Description                  |
|--------|---------------------|---------------|------------------------------|
| GET    | `/api/issues/search`| Yes           | Search and filter issues     |

### Query Parameters

| Parameter  | Type   | Required | Description                            |
|------------|--------|----------|----------------------------------------|
| projectId  | Long   | Yes      | Filter to a specific project           |
| keyword    | String | No       | Partial match on issue title           |
| status     | String | No       | `TO_DO`, `IN_PROGRESS`, or `DONE`      |
| priority   | String | No       | `LOW`, `MEDIUM`, or `HIGH`             |
| assigneeId | Long   | No       | Filter by assignee user ID             |

### Example Request
```
GET /api/issues/search?projectId=1&keyword=login&status=TO_DO&priority=HIGH
```

### Response: 200 OK
```json
{
  "success": true,
  "message": "Issues retrieved",
  "data": [
    {
      "id": 1,
      "title": "Fix login form validation",
      "status": "TO_DO",
      "priority": "HIGH"
    }
  ]
}
```

---

## UI States

| State         | Description                                       |
|---------------|---------------------------------------------------|
| Default        | All issues shown, filter fields empty             |
| Searching      | Results update after form submit                  |
| No results     | "No issues found" empty state                     |
| After reset    | Full issue list reloaded                          |

---

## Edge Cases

- Keyword with special characters (e.g., `%`, `'`) → safely parameterized in JPQL query
- No issues match the filter → empty list returned (not an error)
- Invalid status value in URL (e.g., `?status=INVALID`) → Spring returns 400 (enum binding fails)
- Very long keyword → still works (LIKE query handles it; no SQL injection via parameterized JPQL)
- Filtering with only `projectId` returns all issues for that project

---

## Test Cases

### Unit (Backend)
- `searchIssues_ByKeyword_ReturnsMatches`
- `searchIssues_ByStatus_FiltersCorrectly`
- `searchIssues_CombinedFilters_NarrowsResults`

### E2E (Playwright)
- Filter bar is visible on the project detail page
- Searching by keyword narrows results
- Clicking Reset restores the full list
- (Covered implicitly by the project detail page tests)
