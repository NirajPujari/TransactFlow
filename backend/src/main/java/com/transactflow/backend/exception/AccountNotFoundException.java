package com.transactflow.backend.exception;

/**
 * Thrown when a requested account ID does not exist.
 */
public class AccountNotFoundException extends RuntimeException {
    public AccountNotFoundException(String message) {
        super(message);
    }
}
