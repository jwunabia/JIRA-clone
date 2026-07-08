package com.jiraclone.backend.seed;

import com.jiraclone.backend.entity.Comment;
import com.jiraclone.backend.entity.Issue;
import com.jiraclone.backend.entity.Issue.IssuePriority;
import com.jiraclone.backend.entity.Issue.IssueStatus;
import com.jiraclone.backend.entity.Project;
import com.jiraclone.backend.entity.Project.ProjectStatus;
import com.jiraclone.backend.entity.User;
import com.jiraclone.backend.repository.CommentRepository;
import com.jiraclone.backend.repository.IssueRepository;
import com.jiraclone.backend.repository.ProjectRepository;
import com.jiraclone.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds the database with sample data on startup.
 * Only runs if app.seed.enabled=true in application.properties.
 *
 * Great for local dev — you get a working app immediately!
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final IssueRepository issueRepository;
    private final CommentRepository commentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Skip if data already exists
        if (userRepository.count() > 0) {
            System.out.println("✓ Database already seeded, skipping.");
            return;
        }

        System.out.println("🌱 Seeding database with sample data...");

        // 1. Create users
        User alice = createUser("alice@example.com", "Alice Johnson");
        User bob = createUser("bob@example.com", "Bob Smith");
        User charlie = createUser("charlie@example.com", "Charlie Davis");

        // 2. Create projects
        Project webProject = createProject("WEB", "Website Redesign",
                "Modernize company website with new branding", alice);
        Project backendProject = createProject("BACK", "Backend Refactor",
                "Migrate API to microservices", bob);

        // 3. Create issues
        Issue webIssue1 = createIssue(
                "Fix login form validation",
                "Email field doesn't validate properly on Safari",
                IssueStatus.TO_DO,
                IssuePriority.HIGH,
                webProject,
                alice,
                bob
        );

        Issue webIssue2 = createIssue(
                "Add dark mode toggle",
                "Users want a dark theme option in settings",
                IssueStatus.IN_PROGRESS,
                IssuePriority.MEDIUM,
                webProject,
                bob,
                alice
        );

        Issue webIssue3 = createIssue(
                "Update footer copyright year",
                "Still shows 2023",
                IssueStatus.DONE,
                IssuePriority.LOW,
                webProject,
                alice,
                charlie
        );

        Issue backIssue1 = createIssue(
                "Setup CI/CD pipeline",
                "Automate testing and deployment",
                IssueStatus.TO_DO,
                IssuePriority.HIGH,
                backendProject,
                bob,
                bob
        );

        Issue backIssue2 = createIssue(
                "Add Swagger documentation",
                "Document all API endpoints",
                IssueStatus.IN_PROGRESS,
                IssuePriority.MEDIUM,
                backendProject,
                charlie,
                charlie
        );

        // 4. Create comments
        createComment("I can reproduce this on Chrome too.", webIssue1, bob);
        createComment("Working on a fix now, will have PR ready tomorrow.", webIssue1, bob);
        createComment("Fixed in commit abc123.", webIssue3, charlie);
        createComment("Let's use GitHub Actions for this.", backIssue1, bob);

        System.out.println("✅ Seeding complete!");
        System.out.println("   - 3 users (password for all: 'password')");
        System.out.println("   - 2 projects");
        System.out.println("   - 5 issues");
        System.out.println("   - 4 comments");
    }

    private User createUser(String email, String name) {
        User user = User.builder()
                .email(email)
                .password(passwordEncoder.encode("password"))
                .name(name)
                .build();
        return userRepository.save(user);
    }

    private Project createProject(String key, String name, String description, User owner) {
        Project project = Project.builder()
                .key(key)
                .name(name)
                .description(description)
                .status(ProjectStatus.ACTIVE)
                .owner(owner)
                .build();
        return projectRepository.save(project);
    }

    private Issue createIssue(
            String title,
            String description,
            IssueStatus status,
            IssuePriority priority,
            Project project,
            User reporter,
            User assignee) {

        Issue issue = Issue.builder()
                .title(title)
                .description(description)
                .status(status)
                .priority(priority)
                .project(project)
                .reporter(reporter)
                .assignee(assignee)
                .build();
        return issueRepository.save(issue);
    }

    private Comment createComment(String body, Issue issue, User author) {
        Comment comment = Comment.builder()
                .body(body)
                .issue(issue)
                .author(author)
                .build();
        return commentRepository.save(comment);
    }
}
