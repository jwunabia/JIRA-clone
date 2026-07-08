package com.jiraclone.backend.repository;

import com.jiraclone.backend.entity.Issue;
import com.jiraclone.backend.entity.Issue.IssueStatus;
import com.jiraclone.backend.entity.Issue.IssuePriority;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IssueRepository extends JpaRepository<Issue, Long> {

    // All issues for a given project
    List<Issue> findByProjectIdOrderByCreatedAtDesc(Long projectId);

    // Filter by status within a project
    List<Issue> findByProjectIdAndStatus(Long projectId, IssueStatus status);

    // Filter by assignee
    List<Issue> findByAssigneeId(Long assigneeId);

    // Count issues by status in a project (used by dashboard)
    long countByProjectIdAndStatus(Long projectId, IssueStatus status);

    // Count all issues across all projects by status (global dashboard)
    long countByStatus(IssueStatus status);

    // Search issues by title keyword (case-insensitive, across all projects)
    @Query("SELECT i FROM Issue i WHERE LOWER(i.title) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Issue> searchByTitle(@Param("keyword") String keyword);

    // Search and filter within a project
    @Query("""
        SELECT i FROM Issue i
        WHERE i.project.id = :projectId
        AND (:status IS NULL OR i.status = :status)
        AND (:priority IS NULL OR i.priority = :priority)
        AND (:assigneeId IS NULL OR i.assignee.id = :assigneeId)
        AND (:keyword IS NULL OR LOWER(i.title) LIKE LOWER(CONCAT('%', :keyword, '%')))
        ORDER BY i.createdAt DESC
        """)
    List<Issue> searchIssues(
        @Param("projectId")  Long projectId,
        @Param("status")     IssueStatus status,
        @Param("priority")   IssuePriority priority,
        @Param("assigneeId") Long assigneeId,
        @Param("keyword")    String keyword
    );

    // Recent issues across all projects (for dashboard)
    List<Issue> findTop10ByOrderByCreatedAtDesc();
}
