package com.jiraclone.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jiraclone.backend.dto.project.CreateProjectRequest;
import com.jiraclone.backend.dto.project.ProjectResponse;
import com.jiraclone.backend.dto.user.UserResponse;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.service.ProjectService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProjectController.class)
@AutoConfigureMockMvc(addFilters = false)
class ProjectControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ProjectService projectService;

    @Test
    @WithMockUser
    void createProject_ValidRequest_ReturnsCreated() throws Exception {
        CreateProjectRequest request = new CreateProjectRequest();
        request.setName("Test Project");
        request.setDescription("Test description");
        request.setKey("TEST");

        ProjectResponse response = ProjectResponse.builder()
                .id(1L).name("Test Project").key("TEST").status("ACTIVE")
                .owner(UserResponse.builder().id(1L).email("test@example.com").name("Test").build())
                .issueCount(0).createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now())
                .build();

        when(projectService.createProject(any(CreateProjectRequest.class), any(User.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/projects")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Test Project"))
                .andExpect(jsonPath("$.data.key").value("TEST"));
    }

    @Test
    @WithMockUser
    void createProject_InvalidKey_ReturnsBadRequest() throws Exception {
        CreateProjectRequest request = new CreateProjectRequest();
        request.setName("Test Project");
        request.setKey("test"); // lowercase — should fail validation

        mockMvc.perform(post("/api/projects")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @WithMockUser
    void getAllProjects_ReturnsProjects() throws Exception {
        ProjectResponse proj1 = ProjectResponse.builder()
                .id(1L).name("Project 1").key("P1").status("ACTIVE")
                .owner(UserResponse.builder().id(1L).email("test@test.com").name("Test").build())
                .issueCount(0).createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now())
                .build();

        when(projectService.getAllProjects()).thenReturn(List.of(proj1));

        mockMvc.perform(get("/api/projects")
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[0].key").value("P1"));
    }

    @Test
    @WithMockUser
    void archiveProject_CallsService() throws Exception {
        mockMvc.perform(patch("/api/projects/1/archive")
                        .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(projectService).archiveProject(1L);
    }
}
