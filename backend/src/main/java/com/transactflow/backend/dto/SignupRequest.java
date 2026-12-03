package com.transactflow.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

/**
 * Request payload for registering a new CLIENT user and bank account.
 */
public class SignupRequest {

    @NotBlank(message = "Full name is required.")
    @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters.")
    private String fullName;

    @NotBlank(message = "User ID is required.")
    @Size(min = 3, max = 50, message = "User ID must be between 3 and 50 characters.")
    @Pattern(
            regexp = "^[a-zA-Z0-9._-]+$",
            message = "User ID may only contain letters, numbers, dots, underscores, or hyphens."
    )
    private String username;

    @NotBlank(message = "Password is required.")
    @Size(min = 6, max = 100, message = "Password must be at least 6 characters.")
    private String password;

    @DecimalMin(value = "0.00", message = "Initial deposit cannot be negative.")
    @Digits(integer = 10, fraction = 2, message = "Initial deposit must have at most 10 integer digits and 2 decimal places.")
    private BigDecimal initialDeposit;

    public SignupRequest() {
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public BigDecimal getInitialDeposit() {
        return initialDeposit;
    }

    public void setInitialDeposit(BigDecimal initialDeposit) {
        this.initialDeposit = initialDeposit;
    }
}
