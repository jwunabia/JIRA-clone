package com.jiraclone.backend.controller;

import com.jiraclone.backend.dto.ApiResponse;
import com.jiraclone.backend.dto.project.CreateProjectRequest;
import com.jiraclone.backend.dto.project.ProjectResponse;
import com.jiraclone.backend.dto.project.UpdateProjectRequest;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * CRUD endpoints for projects.
 *
 * Base path: /api/projects
 */
@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    /**
     * POST /api/projects
     * Create a new project. The current user becomes the owner.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<ProjectResponse>> create(
            @Valid @RequestBody CreateProjectRequest request,
            @AuthenticationPrincipal User currentUser) {

        ProjectResponse project = projectService.createProject(request, currentUser);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.success("Project created", project));
    }

    /**
     * GET /api/projects
     * List all projects.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<ProjectResponse>>> getAll() {
        List<ProjectResponse> projects = projectService.getAllProjects();
        return ResponseEntity.ok(ApiResponse.success("Projects retrieved", projects));
    }

    /**
     * GET /api/projects/{id}
     * Get a single project by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProjectResponse>> getOne(@PathVariable Long id) {
        ProjectResponse project = projectService.getProject(id);
        return ResponseEntity.ok(ApiResponse.success("Project retrieved", project));
    }

    /**
     * PUT /api/projects/{id}
     * Update project fields (name, description, or status).
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProjectResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProjectRequest request) {

        ProjectResponse project = projectService.updateProject(id, request);
        return ResponseEntity.ok(ApiResponse.success("Project updated", project));
    }

    /**
     * PATCH /api/projects/{id}/archive
     * Archive a project (sets status to ARCHIVED).
     */
    @PatchMapping("/{id}/archive")
    public ResponseEntity<ApiResponse<Void>> archive(@PathVariable Long id) {
        projectService.archiveProject(id);
        return ResponseEntity.ok(ApiResponse.success("Project archived"));
    }
}
