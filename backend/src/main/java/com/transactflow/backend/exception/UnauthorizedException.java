package com.transactflow.backend.exception;

/**
 * Thrown when Basic Auth credentials are missing or invalid.
 */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
