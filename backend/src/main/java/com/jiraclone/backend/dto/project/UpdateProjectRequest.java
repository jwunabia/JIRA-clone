package com.jiraclone.backend.dto.project;

import com.jiraclone.backend.entity.Project.ProjectStatus;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Request body for PUT /api/projects/{id}
 * All fields are optional — only provided fields get updated.
 */
@Data
public class UpdateProjectRequest {

    @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
    private String name;

    @Size(max = 1000, message = "Description must be under 1000 characters")
    private String description;

    private ProjectStatus status;
}
