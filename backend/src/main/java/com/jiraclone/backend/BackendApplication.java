package com.jiraclone.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Entry point for the Jira Clone backend.
 * @SpringBootApplication enables auto-configuration, component scanning,
 * and marks this as a Spring Boot application.
 */
@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }
}
