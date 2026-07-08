package com.jiraclone.backend.service;

import com.jiraclone.backend.dto.comment.CommentResponse;
import com.jiraclone.backend.dto.comment.CreateCommentRequest;
import com.jiraclone.backend.dto.comment.UpdateCommentRequest;
import com.jiraclone.backend.entity.Comment;
import com.jiraclone.backend.entity.Issue;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.exception.AppException;
import com.jiraclone.backend.repository.CommentRepository;
import com.jiraclone.backend.repository.IssueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Business logic for comments on issues.
 */
@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final IssueRepository issueRepository;

    /**
     * Post a new comment on an issue.
     */
    @Transactional
    public CommentResponse createComment(CreateCommentRequest request, User author) {
        Issue issue = issueRepository.findById(request.getIssueId())
                .orElseThrow(() -> new AppException("Issue not found", HttpStatus.NOT_FOUND));

        Comment comment = Comment.builder()
                .body(request.getBody())
                .issue(issue)
                .author(author)
                .build();

        return CommentResponse.from(commentRepository.save(comment));
    }

    /**
     * Get all comments for an issue (oldest first).
     */
    public List<CommentResponse> getCommentsByIssue(Long issueId) {
        if (!issueRepository.existsById(issueId)) {
            throw new AppException("Issue not found", HttpStatus.NOT_FOUND);
        }
        return commentRepository.findByIssueIdOrderByCreatedAtAsc(issueId)
                .stream()
                .map(CommentResponse::from)
                .toList();
    }

    /**
     * Edit a comment. Only the original author can edit.
     */
    @Transactional
    public CommentResponse updateComment(Long commentId, UpdateCommentRequest request, User currentUser) {
        Comment comment = findOrThrow(commentId);

        // Authorization check: only the author can edit their own comment
        if (!comment.getAuthor().getId().equals(currentUser.getId())) {
            throw new AppException("You can only edit your own comments", HttpStatus.FORBIDDEN);
        }

        comment.setBody(request.getBody());
        return CommentResponse.from(commentRepository.save(comment));
    }

    /**
     * Delete a comment. Only the original author can delete.
     */
    @Transactional
    public void deleteComment(Long commentId, User currentUser) {
        Comment comment = findOrThrow(commentId);

        if (!comment.getAuthor().getId().equals(currentUser.getId())) {
            throw new AppException("You can only delete your own comments", HttpStatus.FORBIDDEN);
        }

        commentRepository.delete(comment);
    }

    // --- Private helpers ---

    private Comment findOrThrow(Long id) {
        return commentRepository.findById(id)
                .orElseThrow(() -> new AppException("Comment not found", HttpStatus.NOT_FOUND));
    }
}
