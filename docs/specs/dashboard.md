# Feature Spec: Dashboard

## Feature Overview

The dashboard gives users an at-a-glance overview of all issue activity across every project. It shows issue counts by status and a list of the 10 most recently created issues.

---

## User Stories

- As a user, I want to see a summary of issue counts so I understand the team's workload.
- As a user, I want to see the most recent issues so I can quickly navigate to active work.
- As a project manager, I want to see how many issues are "Done" vs "In Progress" at a glance.

---

## Acceptance Criteria

- [ ] Dashboard shows 4 stat cards: To Do, In Progress, Done, Total
- [ ] Counts reflect all issues across all projects
- [ ] "Recent Issues" table shows the 10 most recently created issues
- [ ] Each recent issue row is clickable and navigates to `/issues/{id}`
- [ ] Each row shows: priority badge, title, project key, assignee, status badge
- [ ] Dashboard is accessible at `/dashboard` (default landing after login)
- [ ] If there are no issues yet, shows an empty state message

---

## API Endpoints

| Method | Path             | Auth Required | Description             |
|--------|------------------|---------------|-------------------------|
| GET    | `/api/dashboard` | Yes           | Get dashboard summary   |

### Response: 200 OK
```json
{
  "success": true,
  "message": "Dashboard data retrieved",
  "data": {
    "todoCount": 2,
    "inProgressCount": 1,
    "doneCount": 3,
    "totalIssues": 6,
    "recentIssues": [
      {
        "id": 5,
        "title": "Fix login form validation",
        "status": "TO_DO",
        "priority": "HIGH",
        "projectKey": "WEB",
        "assignee": { "name": "Bob Smith" },
        "createdAt": "2024-01-15T10:00:00"
      }
    ]
  }
}
```

---

## UI States

| State    | Description                                          |
|----------|------------------------------------------------------|
| Loading  | Full-page spinner while data loads                   |
| Loaded   | 4 stat cards + recent issues list                    |
| No issues | Stat cards show 0, empty state in recent issues     |
| Error    | Red error box if API call fails                      |

---

## Edge Cases

- New user with no projects → all counts are 0, empty recent list
- More than 10 issues total → only the 10 newest are shown
- Very high issue count → number renders correctly in card
- Offline/backend down → shows error state gracefully

---

## Test Cases

### Unit (Backend)
- `getDashboard_Returns_CorrectCounts` — verifies each status count
- `getDashboard_RecentIssues_LimitedToTen` — verifies max 10 issues returned

### E2E (Playwright)
- Dashboard is accessible after login (implicitly covered by login tests redirecting to `/dashboard`)
- Stat cards render with numeric values
- Recent issues list is clickable
