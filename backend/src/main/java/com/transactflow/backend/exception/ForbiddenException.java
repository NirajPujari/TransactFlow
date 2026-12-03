package com.transactflow.backend.exception;

/**
 * Thrown when an authenticated user attempts to access a resource outside their role/POV.
 */
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) {
        super(message);
    }
}
