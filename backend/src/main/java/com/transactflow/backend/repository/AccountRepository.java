package com.transactflow.backend.repository;

import com.transactflow.backend.model.Account;
import com.transactflow.backend.model.Transaction;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Data access layer for accounts and transactions using Spring JdbcTemplate and PreparedStatement.
 */
@Repository
public class AccountRepository {

    private final JdbcTemplate jdbcTemplate;

    private static final RowMapper<Account> ACCOUNT_ROW_MAPPER = (rs, rowNum) -> {
        Timestamp createdAtTs = rs.getTimestamp("created_at");
        LocalDateTime createdAt = createdAtTs != null ? createdAtTs.toLocalDateTime() : null;
        return new Account(
                rs.getInt("account_id"),
                rs.getString("account_holder"),
                rs.getString("account_number"),
                rs.getBigDecimal("balance"),
                createdAt
        );
    };

    private static final RowMapper<Transaction> TRANSACTION_ROW_MAPPER = (rs, rowNum) -> {
        Timestamp txDateTs = rs.getTimestamp("transaction_date");
        LocalDateTime txDate = txDateTs != null ? txDateTs.toLocalDateTime() : null;
        return new Transaction(
                rs.getInt("transaction_id"),
                rs.getInt("account_id"),
                rs.getString("transaction_type"),
                rs.getBigDecimal("amount"),
                txDate,
                rs.getString("description")
        );
    };

    public AccountRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Account> findAllAccounts() {
        String sql = "SELECT account_id, account_holder, account_number, balance, created_at " +
                     "FROM accounts ORDER BY account_id ASC";
        return jdbcTemplate.query(sql, ACCOUNT_ROW_MAPPER);
    }

    public Account createAccount(String accountHolder, String accountNumber, BigDecimal initialBalance) {
        String sql = "INSERT INTO accounts (account_holder, account_number, balance) VALUES (?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, accountHolder);
            ps.setString(2, accountNumber);
            ps.setBigDecimal(3, initialBalance);
            return ps;
        }, keyHolder);

        Number generatedKey = keyHolder.getKey();
        if (generatedKey == null) {
            throw new IllegalStateException("Failed to retrieve generated account ID.");
        }
        int accountId = generatedKey.intValue();
        return findAccountById(accountId)
                .orElse(new Account(accountId, accountHolder, accountNumber, initialBalance, LocalDateTime.now()));
    }

    public int getNextAccountSequence() {
        String sql = "SELECT COALESCE(MAX(account_id), 0) + 1 FROM accounts";
        Integer next = jdbcTemplate.queryForObject(sql, Integer.class);
        return next != null ? next : 1;
    }

    public Optional<Account> findAccountById(int accountId) {
        String sql = "SELECT account_id, account_holder, account_number, balance, created_at " +
                     "FROM accounts WHERE account_id = ?";
        List<Account> results = jdbcTemplate.query(
                con -> {
                    PreparedStatement ps = con.prepareStatement(sql);
                    ps.setInt(1, accountId);
                    return ps;
                },
                ACCOUNT_ROW_MAPPER
        );
        return results.stream().findFirst();
    }

    public BigDecimal getTotalAmountByType(int accountId, String transactionType) {
        String sql = "SELECT COALESCE(SUM(amount), 0.00) FROM transactions " +
                     "WHERE account_id = ? AND transaction_type = ?";
        BigDecimal total = jdbcTemplate.queryForObject(
                sql,
                BigDecimal.class,
                accountId,
                transactionType
        );
        return total != null ? total : BigDecimal.ZERO;
    }

    public int depositToAccount(int accountId, BigDecimal amount) {
        String sql = "UPDATE accounts SET balance = balance + ? WHERE account_id = ?";
        return jdbcTemplate.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql);
            ps.setBigDecimal(1, amount);
            ps.setInt(2, accountId);
            return ps;
        });
    }

    /**
     * Atomically deducts the withdrawal amount only when sufficient balance is available.
     */
    public int withdrawFromAccount(int accountId, BigDecimal amount) {
        String sql = "UPDATE accounts SET balance = balance - ? WHERE account_id = ? AND balance >= ?";
        return jdbcTemplate.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql);
            ps.setBigDecimal(1, amount);
            ps.setInt(2, accountId);
            ps.setBigDecimal(3, amount);
            return ps;
        });
    }

    public Transaction insertTransaction(int accountId, String transactionType, BigDecimal amount, String description) {
        String sql = "INSERT INTO transactions (account_id, transaction_type, amount, description) VALUES (?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();

        jdbcTemplate.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setInt(1, accountId);
            ps.setString(2, transactionType);
            ps.setBigDecimal(3, amount);
            ps.setString(4, description);
            return ps;
        }, keyHolder);

        Number generatedKey = keyHolder.getKey();
        if (generatedKey == null) {
            throw new IllegalStateException("Failed to retrieve generated transaction ID.");
        }

        int transactionId = generatedKey.intValue();
        return findTransactionById(transactionId)
                .orElse(new Transaction(transactionId, accountId, transactionType, amount, LocalDateTime.now(), description));
    }

    public Optional<Transaction> findTransactionById(int transactionId) {
        String sql = "SELECT transaction_id, account_id, transaction_type, amount, transaction_date, description " +
                     "FROM transactions WHERE transaction_id = ?";
        List<Transaction> results = jdbcTemplate.query(
                con -> {
                    PreparedStatement ps = con.prepareStatement(sql);
                    ps.setInt(1, transactionId);
                    return ps;
                },
                TRANSACTION_ROW_MAPPER
        );
        return results.stream().findFirst();
    }

    public List<Transaction> findTransactionsByAccountId(int accountId, String typeFilter) {
        boolean hasFilter = typeFilter != null && !typeFilter.isBlank();
        String sql = hasFilter
                ? "SELECT transaction_id, account_id, transaction_type, amount, transaction_date, description " +
                  "FROM transactions WHERE account_id = ? AND transaction_type = ? " +
                  "ORDER BY transaction_date DESC, transaction_id DESC"
                : "SELECT transaction_id, account_id, transaction_type, amount, transaction_date, description " +
                  "FROM transactions WHERE account_id = ? " +
                  "ORDER BY transaction_date DESC, transaction_id DESC";

        return jdbcTemplate.query(
                con -> {
                    PreparedStatement ps = con.prepareStatement(sql);
                    ps.setInt(1, accountId);
                    if (hasFilter) {
                        ps.setString(2, typeFilter);
                    }
                    return ps;
                },
                TRANSACTION_ROW_MAPPER
        );
    }
}
