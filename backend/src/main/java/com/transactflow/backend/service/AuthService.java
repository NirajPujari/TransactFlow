package com.transactflow.backend.service;

import com.transactflow.backend.dto.AuthResponse;
import com.transactflow.backend.dto.SignupRequest;
import com.transactflow.backend.exception.ConflictException;
import com.transactflow.backend.exception.ForbiddenException;
import com.transactflow.backend.exception.UnauthorizedException;
import com.transactflow.backend.model.Account;
import com.transactflow.backend.model.User;
import com.transactflow.backend.repository.AccountRepository;
import com.transactflow.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

/**
 * Service handling HTTP Basic Authentication, client registration, and role/POV verification.
 */
@Service
public class AuthService {

    public static final String ROLE_CLIENT = "CLIENT";
    public static final String ROLE_TELLER = "TELLER";

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;

    public AuthService(UserRepository userRepository, AccountRepository accountRepository) {
        this.userRepository = userRepository;
        this.accountRepository = accountRepository;
    }

    public User authenticateBasicHeader(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Basic ")) {
            throw new UnauthorizedException("Authentication required. Please sign in with your ID and password.");
        }

        String base64Credentials = authHeader.substring("Basic ".length()).trim();
        String decoded;
        try {
            byte[] decodedBytes = Base64.getDecoder().decode(base64Credentials);
            decoded = new String(decodedBytes, StandardCharsets.UTF_8);
        } catch (IllegalArgumentException ex) {
            throw new UnauthorizedException("Invalid authentication credentials format.");
        }

        int colonIndex = decoded.indexOf(':');
        if (colonIndex <= 0) {
            throw new UnauthorizedException("User ID and password are required.");
        }

        String username = decoded.substring(0, colonIndex).trim();
        String password = decoded.substring(colonIndex + 1);
        if (username.isEmpty() || password.isEmpty()) {
            throw new UnauthorizedException("User ID and password must not be empty.");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UnauthorizedException("Invalid user ID or password."));

        String expectedHash = sha256Hex(password);
        boolean matches = MessageDigest.isEqual(
                expectedHash.getBytes(StandardCharsets.UTF_8),
                user.getPasswordHash().getBytes(StandardCharsets.UTF_8)
        );
        if (!matches) {
            throw new UnauthorizedException("Invalid user ID or password.");
        }

        return user;
    }

    public AuthResponse login(String authHeader, String expectedRole) {
        User user = authenticateBasicHeader(authHeader);

        if (expectedRole != null && !expectedRole.isBlank()) {
            String normalizedRole = expectedRole.trim().toUpperCase(Locale.ROOT);
            if (!normalizedRole.equals(user.getRole())) {
                String portalName = ROLE_TELLER.equals(normalizedRole) ? "Bank Teller Portal" : "Client Portal";
                throw new ForbiddenException(
                        "This user ID does not have access to the " + portalName + "."
                );
            }
        }

        return new AuthResponse(
                user.getUserId(),
                user.getUsername(),
                user.getFullName(),
                user.getRole(),
                user.getAccountId(),
                "Signed in successfully."
        );
    }

    /**
     * Registers a new CLIENT user and provisions a linked bank account.
     * Teller accounts cannot be created through public signup.
     */
    @Transactional
    public AuthResponse signupClient(SignupRequest request) {
        String normalizedUsername = request.getUsername().trim().toLowerCase(Locale.ROOT);
        String trimmedFullName = request.getFullName().trim();

        if (userRepository.existsByUsername(normalizedUsername)) {
            throw new ConflictException(
                    "User ID '" + normalizedUsername + "' is already taken. Please choose another."
            );
        }

        BigDecimal initialDeposit = request.getInitialDeposit() != null
                ? request.getInitialDeposit().setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        int nextSeq = accountRepository.getNextAccountSequence();
        String accountNumber = String.format("TF%06d", 100000 + nextSeq);

        Account createdAccount = accountRepository.createAccount(trimmedFullName, accountNumber, initialDeposit);

        if (initialDeposit.compareTo(BigDecimal.ZERO) > 0) {
            accountRepository.insertTransaction(
                    createdAccount.getAccountId(),
                    "DEPOSIT",
                    initialDeposit,
                    "Initial account opening deposit"
            );
        }

        String passwordHash = sha256Hex(request.getPassword());
        User createdUser = userRepository.createUser(
                normalizedUsername,
                passwordHash,
                trimmedFullName,
                ROLE_CLIENT,
                createdAccount.getAccountId()
        );

        return new AuthResponse(
                createdUser.getUserId(),
                createdUser.getUsername(),
                createdUser.getFullName(),
                createdUser.getRole(),
                createdUser.getAccountId(),
                "Client account created successfully."
        );
    }

    private String sha256Hex(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 algorithm is unavailable.", ex);
        }
    }
}
