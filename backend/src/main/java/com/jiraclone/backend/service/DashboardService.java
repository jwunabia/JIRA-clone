package com.jiraclone.backend.service;

import com.jiraclone.backend.dto.dashboard.DashboardResponse;
import com.jiraclone.backend.dto.issue.IssueResponse;
import com.jiraclone.backend.entity.Issue.IssueStatus;
import com.jiraclone.backend.repository.IssueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Aggregates summary statistics for the dashboard page.
 */
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final IssueRepository issueRepository;

    /**
     * Returns global counts (across all projects) and the 10 most recent issues.
     */
    public DashboardResponse getDashboard() {
        long todoCount       = issueRepository.countByStatus(IssueStatus.TO_DO);
        long inProgressCount = issueRepository.countByStatus(IssueStatus.IN_PROGRESS);
        long doneCount       = issueRepository.countByStatus(IssueStatus.DONE);

        List<IssueResponse> recentIssues = issueRepository.findTop10ByOrderByCreatedAtDesc()
                .stream()
                .map(IssueResponse::from)
                .toList();

        return DashboardResponse.builder()
                .todoCount(todoCount)
                .inProgressCount(inProgressCount)
                .doneCount(doneCount)
                .totalIssues(todoCount + inProgressCount + doneCount)
                .recentIssues(recentIssues)
                .build();
    }
}
