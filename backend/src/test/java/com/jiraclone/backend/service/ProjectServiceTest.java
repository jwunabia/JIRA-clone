package com.jiraclone.backend.service;

import com.jiraclone.backend.dto.project.CreateProjectRequest;
import com.jiraclone.backend.dto.project.ProjectResponse;
import com.jiraclone.backend.dto.project.UpdateProjectRequest;
import com.jiraclone.backend.entity.Project;
import com.jiraclone.backend.entity.Project.ProjectStatus;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.exception.AppException;
import com.jiraclone.backend.repository.ProjectRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

    @Mock
    private ProjectRepository projectRepository;

    @InjectMocks
    private ProjectService projectService;

    private User owner;
    private Project testProject;
    private CreateProjectRequest createRequest;

    @BeforeEach
    void setUp() {
        owner = User.builder().id(1L).email("owner@example.com").name("Owner").build();

        testProject = Project.builder()
                .id(1L)
                .name("Test Project")
                .description("A test project")
                .key("TEST")
                .status(ProjectStatus.ACTIVE)
                .owner(owner)
                .build();
        // set timestamps manually since @PrePersist doesn't run in unit tests
        testProject.setCreatedAt(LocalDateTime.now());
        testProject.setUpdatedAt(LocalDateTime.now());

        createRequest = new CreateProjectRequest();
        createRequest.setName("Test Project");
        createRequest.setDescription("A test project");
        createRequest.setKey("TEST");
    }

    @Test
    void createProject_Success() {
        when(projectRepository.existsByKey("TEST")).thenReturn(false);
        when(projectRepository.save(any(Project.class))).thenReturn(testProject);

        ProjectResponse response = projectService.createProject(createRequest, owner);

        assertThat(response).isNotNull();
        assertThat(response.getName()).isEqualTo("Test Project");
        assertThat(response.getKey()).isEqualTo("TEST");
        assertThat(response.getStatus()).isEqualTo("ACTIVE");

        verify(projectRepository).save(any(Project.class));
    }

    @Test
    void createProject_DuplicateKey_ThrowsConflict() {
        when(projectRepository.existsByKey("TEST")).thenReturn(true);

        assertThatThrownBy(() -> projectService.createProject(createRequest, owner))
                .isInstanceOf(AppException.class)
                .satisfies(ex -> {
                    AppException appEx = (AppException) ex;
                    assertThat(appEx.getStatus()).isEqualTo(HttpStatus.CONFLICT);
                    assertThat(appEx.getMessage()).contains("TEST");
                });

        verify(projectRepository, never()).save(any());
    }

    @Test
    void getAllProjects_ReturnsList() {
        when(projectRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(testProject));

        List<ProjectResponse> result = projectService.getAllProjects();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getKey()).isEqualTo("TEST");
    }

    @Test
    void getProject_NotFound_ThrowsNotFound() {
        when(projectRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> projectService.getProject(99L))
                .isInstanceOf(AppException.class)
                .satisfies(ex -> {
                    AppException appEx = (AppException) ex;
                    assertThat(appEx.getStatus()).isEqualTo(HttpStatus.NOT_FOUND);
                });
    }

    @Test
    void updateProject_PartialUpdate_OnlyChangesProvidedFields() {
        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));
        when(projectRepository.save(any(Project.class))).thenAnswer(inv -> inv.getArgument(0));

        UpdateProjectRequest request = new UpdateProjectRequest();
        request.setName("Updated Name");
        // description and status not provided — should stay unchanged

        ProjectResponse response = projectService.updateProject(1L, request);

        assertThat(response.getName()).isEqualTo("Updated Name");
        assertThat(response.getStatus()).isEqualTo("ACTIVE"); // unchanged
    }

    @Test
    void archiveProject_SetsStatusToArchived() {
        when(projectRepository.findById(1L)).thenReturn(Optional.of(testProject));
        when(projectRepository.save(any(Project.class))).thenAnswer(inv -> inv.getArgument(0));

        projectService.archiveProject(1L);

        assertThat(testProject.getStatus()).isEqualTo(ProjectStatus.ARCHIVED);
        verify(projectRepository).save(testProject);
    }
}
