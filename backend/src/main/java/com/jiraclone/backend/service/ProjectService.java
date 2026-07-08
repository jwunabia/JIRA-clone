package com.jiraclone.backend.service;

import com.jiraclone.backend.dto.project.CreateProjectRequest;
import com.jiraclone.backend.dto.project.ProjectResponse;
import com.jiraclone.backend.dto.project.UpdateProjectRequest;
import com.jiraclone.backend.entity.Project;
import com.jiraclone.backend.entity.Project.ProjectStatus;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.exception.AppException;
import com.jiraclone.backend.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Business logic for project management.
 */
@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;

    /**
     * Create a new project. The logged-in user becomes the owner.
     */
    @Transactional
    public ProjectResponse createProject(CreateProjectRequest request, User owner) {
        // Project keys must be globally unique
        if (projectRepository.existsByKey(request.getKey())) {
            throw new AppException(
                "Project key '" + request.getKey() + "' is already taken", HttpStatus.CONFLICT
            );
        }

        Project project = Project.builder()
                .name(request.getName())
                .description(request.getDescription())
                .key(request.getKey())
                .status(ProjectStatus.ACTIVE)
                .owner(owner)
                .build();

        return ProjectResponse.from(projectRepository.save(project));
    }

    /**
     * Get all projects (newest first).
     */
    public List<ProjectResponse> getAllProjects() {
        return projectRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(ProjectResponse::from)
                .toList();
    }

    /**
     * Get a single project by ID.
     */
    public ProjectResponse getProject(Long id) {
        Project project = findOrThrow(id);
        return ProjectResponse.from(project);
    }

    /**
     * Update name, description, or status of a project.
     * Only the owner can update (checked in controller via security).
     */
    @Transactional
    public ProjectResponse updateProject(Long id, UpdateProjectRequest request) {
        Project project = findOrThrow(id);

        // Only update fields that were actually provided
        if (request.getName() != null) {
            project.setName(request.getName());
        }
        if (request.getDescription() != null) {
            project.setDescription(request.getDescription());
        }
        if (request.getStatus() != null) {
            project.setStatus(request.getStatus());
        }

        return ProjectResponse.from(projectRepository.save(project));
    }

    /**
     * Archive a project (soft-delete: keeps data but marks it inactive).
     */
    @Transactional
    public void archiveProject(Long id) {
        Project project = findOrThrow(id);
        project.setStatus(ProjectStatus.ARCHIVED);
        projectRepository.save(project);
    }

    // --- Private helpers ---

    private Project findOrThrow(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new AppException("Project not found", HttpStatus.NOT_FOUND));
    }
}
