package com.transactflow.backend.controller;

import com.transactflow.backend.config.AuthInterceptor;
import com.transactflow.backend.dto.AccountResponse;
import com.transactflow.backend.dto.BalanceResponse;
import com.transactflow.backend.dto.TransactionRequest;
import com.transactflow.backend.dto.TransactionResponse;
import com.transactflow.backend.exception.ForbiddenException;
import com.transactflow.backend.model.Account;
import com.transactflow.backend.model.Transaction;
import com.transactflow.backend.model.User;
import com.transactflow.backend.service.AccountService;
import com.transactflow.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Objects;

/**
 * REST controller exposing banking account and transaction endpoints
 * with role-based access control for CLIENT and TELLER POVs.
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
    public ResponseEntity<List<Account>> listAccounts(
            @RequestAttribute(AuthInterceptor.AUTHENTICATED_USER_ATTR) User currentUser
    ) {
        List<Account> allAccounts = accountService.listAccounts();
        if (AuthService.ROLE_CLIENT.equals(currentUser.getRole())) {
            List<Account> ownAccounts = allAccounts.stream()
                    .filter(acc -> Objects.equals(acc.getAccountId(), currentUser.getAccountId()))
                    .toList();
            return ResponseEntity.ok(ownAccounts);
        }
        return ResponseEntity.ok(allAccounts);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AccountResponse> getAccountDetails(
            @PathVariable int id,
            @RequestAttribute(AuthInterceptor.AUTHENTICATED_USER_ATTR) User currentUser
    ) {
        authorizeAccountAccess(currentUser, id);
        return ResponseEntity.ok(accountService.getAccountDetails(id));
    }

    @GetMapping("/{id}/balance")
    public ResponseEntity<BalanceResponse> getBalance(
            @PathVariable int id,
            @RequestAttribute(AuthInterceptor.AUTHENTICATED_USER_ATTR) User currentUser
    ) {
        authorizeAccountAccess(currentUser, id);
        return ResponseEntity.ok(accountService.getBalance(id));
    }

    @PostMapping("/{id}/deposit")
    public ResponseEntity<TransactionResponse> deposit(
            @PathVariable int id,
            @Valid @RequestBody TransactionRequest request,
            @RequestAttribute(AuthInterceptor.AUTHENTICATED_USER_ATTR) User currentUser
    ) {
        authorizeAccountAccess(currentUser, id);
        return ResponseEntity.ok(accountService.deposit(id, request));
    }

    @PostMapping("/{id}/withdraw")
    public ResponseEntity<TransactionResponse> withdraw(
            @PathVariable int id,
            @Valid @RequestBody TransactionRequest request,
            @RequestAttribute(AuthInterceptor.AUTHENTICATED_USER_ATTR) User currentUser
    ) {
        authorizeAccountAccess(currentUser, id);
        return ResponseEntity.ok(accountService.withdraw(id, request));
    }

    @GetMapping("/{id}/transactions")
    public ResponseEntity<List<Transaction>> getTransactions(
            @PathVariable int id,
            @RequestParam(required = false) String type,
            @RequestAttribute(AuthInterceptor.AUTHENTICATED_USER_ATTR) User currentUser
    ) {
        authorizeAccountAccess(currentUser, id);
        return ResponseEntity.ok(accountService.getTransactionHistory(id, type));
    }

    private void authorizeAccountAccess(User currentUser, int requestedAccountId) {
        if (AuthService.ROLE_TELLER.equals(currentUser.getRole())) {
            return;
        }
        if (!Objects.equals(currentUser.getAccountId(), requestedAccountId)) {
            throw new ForbiddenException(
                    "Access denied. Clients can only view or transact on their own account."
            );
        }
    }
}
