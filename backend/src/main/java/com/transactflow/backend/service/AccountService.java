package com.transactflow.backend.service;

import com.transactflow.backend.dto.AccountResponse;
import com.transactflow.backend.dto.BalanceResponse;
import com.transactflow.backend.dto.TransactionRequest;
import com.transactflow.backend.dto.TransactionResponse;
import com.transactflow.backend.exception.AccountNotFoundException;
import com.transactflow.backend.exception.InsufficientBalanceException;
import com.transactflow.backend.exception.InvalidTransactionException;
import com.transactflow.backend.model.Account;
import com.transactflow.backend.model.Transaction;
import com.transactflow.backend.repository.AccountRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

/**
 * Business logic layer for account enquiries, deposits, withdrawals, and transaction history.
 */
@Service
public class AccountService {

    private static final String TYPE_DEPOSIT = "DEPOSIT";
    private static final String TYPE_WITHDRAWAL = "WITHDRAWAL";

    private final AccountRepository accountRepository;

    public AccountService(AccountRepository accountRepository) {
        this.accountRepository = accountRepository;
    }

    public List<Account> listAccounts() {
        return accountRepository.findAllAccounts();
    }

    public AccountResponse getAccountDetails(int accountId) {
        Account account = requireAccount(accountId);
        BigDecimal totalDeposits = accountRepository.getTotalAmountByType(accountId, TYPE_DEPOSIT);
        BigDecimal totalWithdrawals = accountRepository.getTotalAmountByType(accountId, TYPE_WITHDRAWAL);

        return new AccountResponse(
                account.getAccountId(),
                account.getAccountHolder(),
                account.getAccountNumber(),
                account.getBalance(),
                totalDeposits,
                totalWithdrawals,
                account.getCreatedAt()
        );
    }

    public BalanceResponse getBalance(int accountId) {
        Account account = requireAccount(accountId);
        return new BalanceResponse(
                account.getAccountId(),
                account.getAccountHolder(),
                account.getAccountNumber(),
                account.getBalance(),
                LocalDateTime.now()
        );
    }

    @Transactional
    public TransactionResponse deposit(int accountId, TransactionRequest request) {
        Account account = requireAccount(accountId);
        BigDecimal amount = validateAndNormalizeAmount(request);
        String description = normalizeDescription(request.getDescription(), "Cash deposit");

        int updatedRows = accountRepository.depositToAccount(accountId, amount);
        if (updatedRows == 0) {
            throw new AccountNotFoundException("Account with ID " + accountId + " was not found.");
        }

        Transaction recorded = accountRepository.insertTransaction(accountId, TYPE_DEPOSIT, amount, description);
        Account updatedAccount = requireAccount(accountId);

        return new TransactionResponse(
                recorded.getTransactionId(),
                updatedAccount.getAccountId(),
                account.getAccountNumber(),
                TYPE_DEPOSIT,
                amount,
                updatedAccount.getBalance(),
                recorded.getTransactionDate(),
                recorded.getDescription(),
                "Deposit completed successfully."
        );
    }

    @Transactional
    public TransactionResponse withdraw(int accountId, TransactionRequest request) {
        Account account = requireAccount(accountId);
        BigDecimal amount = validateAndNormalizeAmount(request);

        if (account.getBalance().compareTo(amount) < 0) {
            throw new InsufficientBalanceException(
                    "Insufficient balance. Available balance is " + account.getBalance().toPlainString() + "."
            );
        }

        int updatedRows = accountRepository.withdrawFromAccount(accountId, amount);
        if (updatedRows == 0) {
            Account latest = requireAccount(accountId);
            throw new InsufficientBalanceException(
                    "Insufficient balance. Available balance is " + latest.getBalance().toPlainString() + "."
            );
        }

        String description = normalizeDescription(request.getDescription(), "Cash withdrawal");
        Transaction recorded = accountRepository.insertTransaction(accountId, TYPE_WITHDRAWAL, amount, description);
        Account updatedAccount = requireAccount(accountId);

        return new TransactionResponse(
                recorded.getTransactionId(),
                updatedAccount.getAccountId(),
                account.getAccountNumber(),
                TYPE_WITHDRAWAL,
                amount,
                updatedAccount.getBalance(),
                recorded.getTransactionDate(),
                recorded.getDescription(),
                "Withdrawal completed successfully."
        );
    }

    public List<Transaction> getTransactionHistory(int accountId, String type) {
        requireAccount(accountId);
        String normalizedType = null;
        if (type != null && !type.isBlank()) {
            normalizedType = type.trim().toUpperCase(Locale.ROOT);
            if (!TYPE_DEPOSIT.equals(normalizedType) && !TYPE_WITHDRAWAL.equals(normalizedType)) {
                throw new InvalidTransactionException(
                        "Invalid transaction type filter. Allowed values are DEPOSIT or WITHDRAWAL."
                );
            }
        }
        return accountRepository.findTransactionsByAccountId(accountId, normalizedType);
    }

    private Account requireAccount(int accountId) {
        if (accountId <= 0) {
            throw new InvalidTransactionException("Account ID must be a positive number.");
        }
        return accountRepository.findAccountById(accountId)
                .orElseThrow(() -> new AccountNotFoundException("Account with ID " + accountId + " was not found."));
    }

    private BigDecimal validateAndNormalizeAmount(TransactionRequest request) {
        if (request == null || request.getAmount() == null) {
            throw new InvalidTransactionException("Transaction amount is required.");
        }
        BigDecimal amount = request.getAmount();
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException("Transaction amount must be greater than zero.");
        }
        return amount.setScale(2, RoundingMode.HALF_UP);
    }

    private String normalizeDescription(String description, String fallback) {
        if (description == null || description.trim().isEmpty()) {
            return fallback;
        }
        String trimmed = description.trim();
        return trimmed.length() > 255 ? trimmed.substring(0, 255) : trimmed;
    }
}
