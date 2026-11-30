package com.transactflow.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Response payload for balance enquiry requests.
 */
public class BalanceResponse {
    private Integer accountId;
    private String accountHolder;
    private String accountNumber;
    private BigDecimal balance;
    private LocalDateTime retrievedAt;

    public BalanceResponse() {
    }

    public BalanceResponse(Integer accountId, String accountHolder, String accountNumber, BigDecimal balance, LocalDateTime retrievedAt) {
        this.accountId = accountId;
        this.accountHolder = accountHolder;
        this.accountNumber = accountNumber;
        this.balance = balance;
        this.retrievedAt = retrievedAt;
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

    public LocalDateTime getRetrievedAt() {
        return retrievedAt;
    }

    public void setRetrievedAt(LocalDateTime retrievedAt) {
        this.retrievedAt = retrievedAt;
    }
}
