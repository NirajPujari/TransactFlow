package com.transactflow.backend.dto;

/**
 * Response payload returned after successful Basic Auth login.
 */
public class AuthResponse {
    private Integer userId;
    private String username;
    private String fullName;
    private String role;
    private Integer accountId;
    private String message;

    public AuthResponse() {
    }

    public AuthResponse(
            Integer userId,
            String username,
            String fullName,
            String role,
            Integer accountId,
            String message
    ) {
        this.userId = userId;
        this.username = username;
        this.fullName = fullName;
        this.role = role;
        this.accountId = accountId;
        this.message = message;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public Integer getAccountId() {
        return accountId;
    }

    public void setAccountId(Integer accountId) {
        this.accountId = accountId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
