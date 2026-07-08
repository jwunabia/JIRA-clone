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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IssueServiceTest {

    @Mock private IssueRepository issueRepository;
    @Mock private ProjectRepository projectRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks
    private IssueService issueService;

    private User reporter;
    private User assignee;
    private Project project;
    private Issue testIssue;

    @BeforeEach
    void setUp() {
        reporter = User.builder().id(1L).email("reporter@test.com").name("Reporter").build();
        assignee = User.builder().id(2L).email("assignee@test.com").name("Assignee").build();

        project = Project.builder()
                .id(1L).name("Test Project").key("TEST")
                .status(Project.ProjectStatus.ACTIVE).owner(reporter)
                .build();
        project.setCreatedAt(LocalDateTime.now());
        project.setUpdatedAt(LocalDateTime.now());

        testIssue = Issue.builder()
                .id(1L).title("Test Issue").description("Issue description")
                .status(IssueStatus.TO_DO).priority(IssuePriority.MEDIUM)
                .project(project).reporter(reporter).assignee(assignee)
                .build();
        testIssue.setCreatedAt(LocalDateTime.now());
        testIssue.setUpdatedAt(LocalDateTime.now());
    }

    @Test
    void createIssue_Success() {
        CreateIssueRequest request = new CreateIssueRequest();
        request.setTitle("New Issue");
        request.setProjectId(1L);
        request.setAssigneeId(2L);

        when(projectRepository.findById(1L)).thenReturn(Optional.of(project));
        when(userRepository.findById(2L)).thenReturn(Optional.of(assignee));
        when(issueRepository.save(any(Issue.class))).thenReturn(testIssue);

        IssueResponse response = issueService.createIssue(request, reporter);

        assertThat(response).isNotNull();
        assertThat(response.getTitle()).isEqualTo("Test Issue");
        assertThat(response.getStatus()).isEqualTo("TO_DO");
        verify(issueRepository).save(any(Issue.class));
    }

    @Test
    void createIssue_ProjectNotFound_ThrowsNotFound() {
        CreateIssueRequest request = new CreateIssueRequest();
        request.setTitle("New Issue");
        request.setProjectId(99L);

        when(projectRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> issueService.createIssue(request, reporter))
                .isInstanceOf(AppException.class)
                .hasMessageContaining("Project not found");
    }

    @Test
    void updateStatus_ChangesStatus() {
        when(issueRepository.findById(1L)).thenReturn(Optional.of(testIssue));
        when(issueRepository.save(any(Issue.class))).thenAnswer(inv -> inv.getArgument(0));

        IssueResponse response = issueService.updateStatus(1L, IssueStatus.IN_PROGRESS);

        assertThat(response.getStatus()).isEqualTo("IN_PROGRESS");
        assertThat(testIssue.getStatus()).isEqualTo(IssueStatus.IN_PROGRESS);
    }

    @Test
    void deleteIssue_DeletesSuccessfully() {
        when(issueRepository.findById(1L)).thenReturn(Optional.of(testIssue));

        issueService.deleteIssue(1L);

        verify(issueRepository).delete(testIssue);
    }

    @Test
    void deleteIssue_NotFound_ThrowsAppException() {
        when(issueRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> issueService.deleteIssue(99L))
                .isInstanceOf(AppException.class)
                .hasMessageContaining("Issue not found");
    }

    @Test
    void getIssuesByProject_ProjectNotFound_Throws() {
        when(projectRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> issueService.getIssuesByProject(99L))
                .isInstanceOf(AppException.class)
                .hasMessageContaining("Project not found");
    }

    @Test
    void getIssuesByProject_ReturnsIssues() {
        when(projectRepository.existsById(1L)).thenReturn(true);
        when(issueRepository.findByProjectIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(testIssue));

        List<IssueResponse> issues = issueService.getIssuesByProject(1L);

        assertThat(issues).hasSize(1);
        assertThat(issues.get(0).getTitle()).isEqualTo("Test Issue");
    }
}
