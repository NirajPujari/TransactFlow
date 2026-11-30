package com.transactflow.backend.exception;

/**
 * Thrown when a transaction request contains invalid parameters or amounts.
 */
public class InvalidTransactionException extends RuntimeException {
    public InvalidTransactionException(String message) {
        super(message);
    }
}
