package com.jiraclone.backend.controller;

import com.jiraclone.backend.dto.ApiResponse;
import com.jiraclone.backend.dto.issue.CreateIssueRequest;
import com.jiraclone.backend.dto.issue.IssueResponse;
import com.jiraclone.backend.dto.issue.UpdateIssueRequest;
import com.jiraclone.backend.entity.Issue.IssuePriority;
import com.jiraclone.backend.entity.Issue.IssueStatus;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.service.IssueService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * CRUD + workflow endpoints for issues.
 *
 * Base path: /api/issues
 */
@RestController
@RequestMapping("/api/issues")
@RequiredArgsConstructor
public class IssueController {

    private final IssueService issueService;

    /**
     * POST /api/issues
     * Create a new issue. Reporter = current user.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<IssueResponse>> create(
            @Valid @RequestBody CreateIssueRequest request,
            @AuthenticationPrincipal User currentUser) {

        IssueResponse issue = issueService.createIssue(request, currentUser);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Issue created", issue));
    }

    /**
     * GET /api/issues?projectId=1
     * List all issues for a project.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<IssueResponse>>> getByProject(
            @RequestParam Long projectId) {

        List<IssueResponse> issues = issueService.getIssuesByProject(projectId);
        return ResponseEntity.ok(ApiResponse.success("Issues retrieved", issues));
    }

    /**
     * GET /api/issues/search?projectId=1&keyword=bug&status=TO_DO&priority=HIGH&assigneeId=2
     * Search and filter issues within a project. All params except projectId are optional.
     */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<IssueResponse>>> search(
            @RequestParam Long projectId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) IssueStatus status,
            @RequestParam(required = false) IssuePriority priority,
            @RequestParam(required = false) Long assigneeId) {

        List<IssueResponse> issues = issueService.searchIssues(projectId, keyword, status, priority, assigneeId);
        return ResponseEntity.ok(ApiResponse.success("Issues retrieved", issues));
    }

    /**
     * GET /api/issues/{id}
     * Get a single issue by ID (includes comment count).
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<IssueResponse>> getOne(@PathVariable Long id) {
        IssueResponse issue = issueService.getIssue(id);
        return ResponseEntity.ok(ApiResponse.success("Issue retrieved", issue));
    }

    /**
     * PUT /api/issues/{id}
     * Update issue fields (title, description, priority, assignee).
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<IssueResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateIssueRequest request) {

        IssueResponse issue = issueService.updateIssue(id, request);
        return ResponseEntity.ok(ApiResponse.success("Issue updated", issue));
    }

    /**
     * PATCH /api/issues/{id}/status
     * Move an issue to a new status (the workflow action).
     * Body: { "status": "IN_PROGRESS" }
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<IssueResponse>> updateStatus(
            @PathVariable Long id,
            @RequestBody UpdateIssueRequest request) {

        if (request.getStatus() == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Status is required"));
        }
        IssueResponse issue = issueService.updateStatus(id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.success("Status updated", issue));
    }

    /**
     * DELETE /api/issues/{id}
     * Permanently delete an issue.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        issueService.deleteIssue(id);
        return ResponseEntity.ok(ApiResponse.success("Issue deleted"));
    }
}
