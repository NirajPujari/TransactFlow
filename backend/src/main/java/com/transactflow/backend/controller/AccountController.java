package com.transactflow.backend.controller;

import com.transactflow.backend.dto.AccountResponse;
import com.transactflow.backend.dto.BalanceResponse;
import com.transactflow.backend.dto.TransactionRequest;
import com.transactflow.backend.dto.TransactionResponse;
import com.transactflow.backend.model.Account;
import com.transactflow.backend.model.Transaction;
import com.transactflow.backend.service.AccountService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST controller exposing banking account and transaction endpoints.
 */
@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping
    public ResponseEntity<List<Account>> listAccounts() {
        return ResponseEntity.ok(accountService.listAccounts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AccountResponse> getAccountDetails(@PathVariable int id) {
        return ResponseEntity.ok(accountService.getAccountDetails(id));
    }

    @GetMapping("/{id}/balance")
    public ResponseEntity<BalanceResponse> getBalance(@PathVariable int id) {
        return ResponseEntity.ok(accountService.getBalance(id));
    }

    @PostMapping("/{id}/deposit")
    public ResponseEntity<TransactionResponse> deposit(
            @PathVariable int id,
            @Valid @RequestBody TransactionRequest request
    ) {
        return ResponseEntity.ok(accountService.deposit(id, request));
    }

    @PostMapping("/{id}/withdraw")
    public ResponseEntity<TransactionResponse> withdraw(
            @PathVariable int id,
            @Valid @RequestBody TransactionRequest request
    ) {
        return ResponseEntity.ok(accountService.withdraw(id, request));
    }

    @GetMapping("/{id}/transactions")
    public ResponseEntity<List<Transaction>> getTransactions(
            @PathVariable int id,
            @RequestParam(required = false) String type
    ) {
        return ResponseEntity.ok(accountService.getTransactionHistory(id, type));
    }
}
