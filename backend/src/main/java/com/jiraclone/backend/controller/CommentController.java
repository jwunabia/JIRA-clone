package com.jiraclone.backend.controller;

import com.jiraclone.backend.dto.ApiResponse;
import com.jiraclone.backend.dto.comment.CommentResponse;
import com.jiraclone.backend.dto.comment.CreateCommentRequest;
import com.jiraclone.backend.dto.comment.UpdateCommentRequest;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * CRUD endpoints for comments on issues.
 *
 * Base path: /api/comments
 */
@RestController
@RequestMapping("/api/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    /**
     * POST /api/comments
     * Create a new comment on an issue. Author = current user.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<CommentResponse>> create(
            @Valid @RequestBody CreateCommentRequest request,
            @AuthenticationPrincipal User currentUser) {

        CommentResponse comment = commentService.createComment(request, currentUser);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Comment added", comment));
    }

    /**
     * GET /api/comments?issueId=1
     * List all comments for an issue (oldest first).
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<CommentResponse>>> getByIssue(
            @RequestParam Long issueId) {

        List<CommentResponse> comments = commentService.getCommentsByIssue(issueId);
        return ResponseEntity.ok(ApiResponse.success("Comments retrieved", comments));
    }

    /**
     * PUT /api/comments/{id}
     * Edit a comment. Only the author can edit.
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CommentResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateCommentRequest request,
            @AuthenticationPrincipal User currentUser) {

        CommentResponse comment = commentService.updateComment(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Comment updated", comment));
    }

    /**
     * DELETE /api/comments/{id}
     * Delete a comment. Only the author can delete.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        commentService.deleteComment(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Comment deleted"));
    }
}
