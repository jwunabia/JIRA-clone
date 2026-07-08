package com.jiraclone.backend.dto.dashboard;

import com.jiraclone.backend.dto.issue.IssueResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Dashboard summary data.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {

    private long todoCount;
    private long inProgressCount;
    private long doneCount;
    private long totalIssues;
    private List<IssueResponse> recentIssues;
}
