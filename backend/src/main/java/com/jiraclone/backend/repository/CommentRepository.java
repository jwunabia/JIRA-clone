package com.jiraclone.backend.repository;

import com.jiraclone.backend.entity.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {

    // All comments for an issue, oldest first (natural reading order)
    List<Comment> findByIssueIdOrderByCreatedAtAsc(Long issueId);
}
