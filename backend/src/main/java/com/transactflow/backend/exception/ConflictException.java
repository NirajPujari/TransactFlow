package com.transactflow.backend.exception;

/**
 * Thrown when a resource already exists (e.g., duplicate username or account number).
 */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) {
        super(message);
    }
}
