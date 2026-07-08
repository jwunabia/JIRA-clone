package com.jiraclone.backend.dto.issue;

import com.jiraclone.backend.entity.Issue.IssuePriority;
import com.jiraclone.backend.entity.Issue.IssueStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Request body for POST /api/issues
 */
@Data
public class CreateIssueRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 200, message = "Title must be between 3 and 200 characters")
    private String title;

    @Size(max = 5000, message = "Description must be under 5000 characters")
    private String description;

    @NotNull(message = "Project ID is required")
    private Long projectId;

    // Optional: defaults to TO_DO if not provided
    private IssueStatus status;

    // Optional: defaults to MEDIUM if not provided
    private IssuePriority priority;

    // Optional: can be null (unassigned)
    private Long assigneeId;
}
