-- TransactFlow Database Initialization Script
CREATE DATABASE IF NOT EXISTS transactflow;
USE transactflow;

-- Accounts Table
CREATE TABLE IF NOT EXISTS accounts (
    account_id INT AUTO_INCREMENT PRIMARY KEY,
    account_holder VARCHAR(100) NOT NULL,
    account_number VARCHAR(20) NOT NULL UNIQUE,
    balance DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_balance_non_negative CHECK (balance >= 0)
);

-- Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    account_id INT NOT NULL,
    transaction_type ENUM('DEPOSIT', 'WITHDRAWAL') NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    transaction_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    description VARCHAR(255),
    CONSTRAINT fk_transactions_account
        FOREIGN KEY (account_id) REFERENCES accounts(account_id)
        ON DELETE CASCADE,
    CONSTRAINT chk_amount_positive CHECK (amount > 0)
);

-- Users Table (Client and Bank Teller credentials for Basic Auth)
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(64) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('CLIENT', 'TELLER') NOT NULL,
    account_id INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_account
        FOREIGN KEY (account_id) REFERENCES accounts(account_id)
        ON DELETE SET NULL
);

-- Sample Accounts (idempotent insertion using account_number unique key)
INSERT IGNORE INTO accounts (account_holder, account_number, balance)
VALUES
    ('Niraj Pujari', 'TF100001', 10000.00),
    ('Aarav Sharma', 'TF100002', 24500.50),
    ('Priya Nair', 'TF100003', 8750.00);

-- Sample Transactions (only insert if transactions table is empty)
INSERT INTO transactions (account_id, transaction_type, amount, description)
SELECT a.account_id, 'DEPOSIT', 10000.00, 'Initial account opening deposit'
FROM accounts a
WHERE a.account_number = 'TF100001'
  AND NOT EXISTS (SELECT 1 FROM transactions WHERE account_id = a.account_id);

INSERT INTO transactions (account_id, transaction_type, amount, description)
SELECT a.account_id, 'DEPOSIT', 25000.50, 'Salary credit - Nov'
FROM accounts a
WHERE a.account_number = 'TF100002'
  AND NOT EXISTS (SELECT 1 FROM transactions WHERE account_id = a.account_id);

INSERT INTO transactions (account_id, transaction_type, amount, description)
SELECT a.account_id, 'WITHDRAWAL', 500.00, 'ATM cash withdrawal'
FROM accounts a
WHERE a.account_number = 'TF100002'
  AND NOT EXISTS (
      SELECT 1 FROM transactions
      WHERE account_id = a.account_id AND transaction_type = 'WITHDRAWAL'
  );

INSERT INTO transactions (account_id, transaction_type, amount, description)
SELECT a.account_id, 'DEPOSIT', 8750.00, 'Initial account funding'
FROM accounts a
WHERE a.account_number = 'TF100003'
  AND NOT EXISTS (SELECT 1 FROM transactions WHERE account_id = a.account_id);

-- Sample Users (SHA-256 password hashes: client123 for clients, teller123 for tellers)
INSERT IGNORE INTO users (username, password_hash, full_name, role, account_id)
SELECT 'niraj', SHA2('client123', 256), 'Niraj Pujari', 'CLIENT', a.account_id
FROM accounts a WHERE a.account_number = 'TF100001';

INSERT IGNORE INTO users (username, password_hash, full_name, role, account_id)
SELECT 'aarav', SHA2('client123', 256), 'Aarav Sharma', 'CLIENT', a.account_id
FROM accounts a WHERE a.account_number = 'TF100002';

INSERT IGNORE INTO users (username, password_hash, full_name, role, account_id)
SELECT 'priya', SHA2('client123', 256), 'Priya Nair', 'CLIENT', a.account_id
FROM accounts a WHERE a.account_number = 'TF100003';

INSERT IGNORE INTO users (username, password_hash, full_name, role, account_id)
VALUES
    ('teller1', SHA2('teller123', 256), 'Rohan Mehta (Senior Teller)', 'TELLER', NULL),
    ('teller2', SHA2('teller123', 256), 'Ananya Rao (Branch Teller)', 'TELLER', NULL);
