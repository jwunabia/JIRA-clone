# Feature Spec: Comments

## Feature Overview

Users can post comments on issues to discuss progress, ask questions, or share updates. Authors can edit and delete their own comments. Other users' comments are read-only.

---

## User Stories

- As a user, I want to add a comment to an issue to share context or updates.
- As a user, I want to edit my own comments if I made a mistake.
- As a user, I want to delete my own comments.
- As a user, I want to see who wrote each comment and when.
- As a user, I should NOT be able to edit or delete other users' comments.

---

## Acceptance Criteria

- [ ] Any authenticated user can comment on any issue
- [ ] Comments are shown in chronological order (oldest first)
- [ ] Each comment shows: author avatar (initials), author name, date, and body text
- [ ] "Edit" and "Delete" buttons only appear for the comment's author
- [ ] Edit replaces the comment body inline
- [ ] Delete shows a confirmation dialog before removing
- [ ] Comment count on the issue is updated after adding/deleting
- [ ] Empty comment body → submit button disabled

---

## API Endpoints

| Method | Path                      | Auth Required | Description             |
|--------|---------------------------|---------------|-------------------------|
| POST   | `/api/comments`           | Yes           | Create comment          |
| GET    | `/api/comments?issueId=`  | Yes           | List comments by issue  |
| PUT    | `/api/comments/{id}`      | Yes           | Update comment (author only) |
| DELETE | `/api/comments/{id}`      | Yes           | Delete comment (author only) |

### Request: POST /api/comments
```json
{
  "body": "I can reproduce this on Chrome too.",
  "issueId": 1
}
```

### Response: 201 Created
```json
{
  "success": true,
  "message": "Comment added",
  "data": {
    "id": 5,
    "body": "I can reproduce this on Chrome too.",
    "issueId": 1,
    "author": { "id": 1, "name": "Alice Johnson" },
    "createdAt": "2024-01-15T10:30:00"
  }
}
```

---

## UI States

| State          | Description                                      |
|----------------|--------------------------------------------------|
| No comments    | Shows empty state text above the form            |
| List           | Stacked comment items with avatar + text         |
| Own comment    | Shows Edit / Delete text buttons below body      |
| Other's comment | No action buttons                               |
| Edit mode      | Inline textarea replaces body text               |
| Submitting     | Add button shows spinner                         |
| Empty textarea | Add Comment button disabled                      |

---

## Edge Cases

- Trying to edit another user's comment → 403 Forbidden from backend
- Trying to delete another user's comment → 403 Forbidden
- Empty body submitted via API directly → 400 Validation error
- Comment body > 5000 chars → rejected with 400
- Deleting a comment while someone else is viewing it → their view still shows it until next refresh
- Issue with many comments → standard vertical scroll

---

## Test Cases

### Unit (Backend)
- `createComment_Success`
- `updateComment_ByDifferentUser_ThrowsForbidden`
- `deleteComment_ByDifferentUser_ThrowsForbidden`
- `getCommentsByIssue_IssueNotFound_Throws`

### E2E (Playwright)
- `can add a comment to an issue`
- `comment input is disabled until text is entered`
- `can delete own comment`
- `comments section shows correct count heading`
- `author name is displayed next to comment`
