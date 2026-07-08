package com.jiraclone.backend.dto.issue;

import com.jiraclone.backend.dto.user.UserResponse;
import com.jiraclone.backend.entity.Issue;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Issue data returned to the frontend.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class IssueResponse {

    private Long id;
    private String title;
    private String description;
    private String status;
    private String priority;
    private Long projectId;
    private String projectName;
    private String projectKey;
    private UserResponse reporter;
    private UserResponse assignee;
    private int commentCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static IssueResponse from(Issue issue) {
        return IssueResponse.builder()
                .id(issue.getId())
                .title(issue.getTitle())
                .description(issue.getDescription())
                .status(issue.getStatus().name())
                .priority(issue.getPriority().name())
                .projectId(issue.getProject().getId())
                .projectName(issue.getProject().getName())
                .projectKey(issue.getProject().getKey())
                .reporter(UserResponse.from(issue.getReporter()))
                .assignee(issue.getAssignee() != null ? UserResponse.from(issue.getAssignee()) : null)
                .commentCount(issue.getComments().size())
                .createdAt(issue.getCreatedAt())
                .updatedAt(issue.getUpdatedAt())
                .build();
    }
}
