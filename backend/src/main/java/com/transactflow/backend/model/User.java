package com.transactflow.backend.model;

import java.time.LocalDateTime;

/**
 * Domain model representing an authenticated user (CLIENT or TELLER).
 */
public class User {
    private Integer userId;
    private String username;
    private String passwordHash;
    private String fullName;
    private String role;
    private Integer accountId;
    private LocalDateTime createdAt;

    public User() {
    }

    public User(
            Integer userId,
            String username,
            String passwordHash,
            String fullName,
            String role,
            Integer accountId,
            LocalDateTime createdAt
    ) {
        this.userId = userId;
        this.username = username;
        this.passwordHash = passwordHash;
        this.fullName = fullName;
        this.role = role;
        this.accountId = accountId;
        this.createdAt = createdAt;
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

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
