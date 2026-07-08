package com.jiraclone.backend.service;

import com.jiraclone.backend.dto.issue.CreateIssueRequest;
import com.jiraclone.backend.dto.issue.IssueResponse;
import com.jiraclone.backend.dto.issue.UpdateIssueRequest;
import com.jiraclone.backend.entity.Issue;
import com.jiraclone.backend.entity.Issue.IssuePriority;
import com.jiraclone.backend.entity.Issue.IssueStatus;
import com.jiraclone.backend.entity.Project;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.exception.AppException;
import com.jiraclone.backend.repository.IssueRepository;
import com.jiraclone.backend.repository.ProjectRepository;
import com.jiraclone.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Business logic for issue (ticket) management.
 */
@Service
@RequiredArgsConstructor
public class IssueService {

    private final IssueRepository issueRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    /**
     * Create a new issue. The current user becomes the reporter.
     */
    @Transactional
    public IssueResponse createIssue(CreateIssueRequest request, User reporter) {
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new AppException("Project not found", HttpStatus.NOT_FOUND));

        // Resolve optional assignee
        User assignee = null;
        if (request.getAssigneeId() != null) {
            assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new AppException("Assignee not found", HttpStatus.NOT_FOUND));
        }

        Issue issue = Issue.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus() != null ? request.getStatus() : IssueStatus.TO_DO)
                .priority(request.getPriority() != null ? request.getPriority() : IssuePriority.MEDIUM)
                .project(project)
                .reporter(reporter)
                .assignee(assignee)
                .build();

        return IssueResponse.from(issueRepository.save(issue));
    }

    /**
     * Get all issues for a project.
     */
    public List<IssueResponse> getIssuesByProject(Long projectId) {
        if (!projectRepository.existsById(projectId)) {
            throw new AppException("Project not found", HttpStatus.NOT_FOUND);
        }
        return issueRepository.findByProjectIdOrderByCreatedAtDesc(projectId)
                .stream()
                .map(IssueResponse::from)
                .toList();
    }

    /**
     * Get a single issue by ID.
     */
    public IssueResponse getIssue(Long id) {
        return IssueResponse.from(findOrThrow(id));
    }

    /**
     * Update an issue. Only updates provided fields.
     */
    @Transactional
    public IssueResponse updateIssue(Long id, UpdateIssueRequest request) {
        Issue issue = findOrThrow(id);

        if (request.getTitle() != null) {
            issue.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            issue.setDescription(request.getDescription());
        }
        if (request.getStatus() != null) {
            issue.setStatus(request.getStatus());
        }
        if (request.getPriority() != null) {
            issue.setPriority(request.getPriority());
        }

        // Handle assignee: if key is present (even if null), update it.
        // We use a flag pattern here via a separate endpoint for status changes.
        // For assignee, a null value in the request means "unassign".
        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new AppException("Assignee not found", HttpStatus.NOT_FOUND));
            issue.setAssignee(assignee);
        }

        return IssueResponse.from(issueRepository.save(issue));
    }

    /**
     * Move an issue to a new status (the core workflow action).
     */
    @Transactional
    public IssueResponse updateStatus(Long id, IssueStatus newStatus) {
        Issue issue = findOrThrow(id);
        issue.setStatus(newStatus);
        return IssueResponse.from(issueRepository.save(issue));
    }

    /**
     * Delete an issue permanently.
     */
    @Transactional
    public void deleteIssue(Long id) {
        Issue issue = findOrThrow(id);
        issueRepository.delete(issue);
    }

    /**
     * Search and filter issues within a project.
     */
    public List<IssueResponse> searchIssues(
            Long projectId,
            String keyword,
            IssueStatus status,
            IssuePriority priority,
            Long assigneeId) {

        return issueRepository.searchIssues(projectId, status, priority, assigneeId, keyword)
                .stream()
                .map(IssueResponse::from)
                .toList();
    }

    // --- Private helpers ---

    private Issue findOrThrow(Long id) {
        return issueRepository.findById(id)
                .orElseThrow(() -> new AppException("Issue not found", HttpStatus.NOT_FOUND));
    }
}
