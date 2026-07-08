package com.jiraclone.backend.dto.issue;

import com.jiraclone.backend.entity.Issue.IssuePriority;
import com.jiraclone.backend.entity.Issue.IssueStatus;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Request body for PUT /api/issues/{id}
 * All fields are optional.
 */
@Data
public class UpdateIssueRequest {

    @Size(min = 3, max = 200, message = "Title must be between 3 and 200 characters")
    private String title;

    @Size(max = 5000, message = "Description must be under 5000 characters")
    private String description;

    private IssueStatus status;

    private IssuePriority priority;

    // null means "unassign"
    private Long assigneeId;
}
