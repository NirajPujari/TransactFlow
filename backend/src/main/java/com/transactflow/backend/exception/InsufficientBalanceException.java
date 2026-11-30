package com.transactflow.backend.exception;

/**
 * Thrown when a withdrawal exceeds the available account balance.
 */
public class InsufficientBalanceException extends RuntimeException {
    public InsufficientBalanceException(String message) {
        super(message);
    }
}
