package com.transactflow.backend.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Domain model representing a bank account in the accounts table.
 */
public class Account {
    private Integer accountId;
    private String accountHolder;
    private String accountNumber;
    private BigDecimal balance;
    private LocalDateTime createdAt;

    public Account() {
    }

    public Account(Integer accountId, String accountHolder, String accountNumber, BigDecimal balance, LocalDateTime createdAt) {
        this.accountId = accountId;
        this.accountHolder = accountHolder;
        this.accountNumber = accountNumber;
        this.balance = balance;
        this.createdAt = createdAt;
    }

    public Integer getAccountId() {
        return accountId;
    }

    public void setAccountId(Integer accountId) {
        this.accountId = accountId;
    }

    public String getAccountHolder() {
        return accountHolder;
    }

    public void setAccountHolder(String accountHolder) {
        this.accountHolder = accountHolder;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public void setAccountNumber(String accountNumber) {
        this.accountNumber = accountNumber;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public void setBalance(BigDecimal balance) {
        this.balance = balance;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
