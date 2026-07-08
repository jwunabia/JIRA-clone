package com.jiraclone.backend.exception;

import org.springframework.http.HttpStatus;
import lombok.Getter;

/**
 * Custom exception used throughout the app.
 * Services throw this; the global handler catches it and returns the right HTTP status.
 *
 * Usage: throw new AppException("Project not found", HttpStatus.NOT_FOUND);
 */
@Getter
public class AppException extends RuntimeException {

    private final HttpStatus status;

    public AppException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }
}
