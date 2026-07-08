package com.jiraclone.backend.repository;

import com.jiraclone.backend.entity.Project;
import com.jiraclone.backend.entity.Project.ProjectStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    // Find project by its key (e.g., "WEB", "BACK")
    Optional<Project> findByKey(String key);

    boolean existsByKey(String key);

    // Find all projects owned by a specific user
    List<Project> findByOwnerId(Long ownerId);

    // Find all active projects
    List<Project> findByStatus(ProjectStatus status);

    // Find all projects ordered by creation date (newest first)
    List<Project> findAllByOrderByCreatedAtDesc();
}
