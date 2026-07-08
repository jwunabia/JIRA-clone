package com.jiraclone.backend.dto.comment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Request body for POST /api/comments
 */
@Data
public class CreateCommentRequest {

    @NotBlank(message = "Comment body is required")
    @Size(min = 1, max = 5000, message = "Comment must be between 1 and 5000 characters")
    private String body;

    @NotNull(message = "Issue ID is required")
    private Long issueId;
}
