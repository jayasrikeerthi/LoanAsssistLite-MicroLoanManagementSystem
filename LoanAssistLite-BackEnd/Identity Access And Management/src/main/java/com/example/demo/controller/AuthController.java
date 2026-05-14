package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.example.demo.audit.AuditableAction;
import com.example.demo.entity.User;
import com.example.demo.exception.ValidationException;
import com.example.demo.repository.UserRepository;
import com.example.demo.securityConfig.JwtUtil;

import java.util.List;

@RestController // Marks this as a REST API controller (methods return JSON/HTTP responses).
@RequestMapping("/loanAssistLite/auth") // All endpoints start with /loanAssistLite/auth.
public class AuthController {

    private static final String STRONG_PASSWORD_REGEX =
            "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&._#-])[A-Za-z\\d@$!%*?&._#-]{8,}$";

    @Autowired
    private UserRepository repo; //  Talks to the database for user operations.

    @Autowired
    private JwtUtil jwtUtil; // Generates JWT tokens.

    @Autowired
    private PasswordEncoder passwordEncoder; // Encodes and verifies passwords securely.

    // SIGNUP
    @PostMapping("/signup")
    @AuditableAction(action = "USER_SIGNUP", resource = "USER")
    public ResponseEntity<String> signup(@RequestBody User user) {
        String email = normalizeEmail(user.getEmail()); // normalizeEmail - trims and lowercases.
        validatePassword(user.getPassword()); // must match regex 

        // Check duplicate-  if email already exists, return 409 CONFLICT.
        List<User> existing = repo.findAllByEmailIgnoreCase(email);
        if (!existing.isEmpty()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("User with this email already exists.");
        }

        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(user.getPassword().trim()));

        User savedUser = repo.save(user);

        if (savedUser.getRole() == null) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("User role is not set.");
        }

        String token = jwtUtil.generateToken(savedUser.getEmail(), savedUser.getRole().name(), savedUser.getUserId());
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .header("message", "User registered successfully")
                .body(token);
    }

    // LOGIN
    @PostMapping("/login")
    @AuditableAction(action = "USER_LOGIN", resource = "USER")
    public ResponseEntity<String> login(@RequestBody User user)
    {
        String email = normalizeEmail(user.getEmail()); // normalizeEmail - trims and lowercases.
        String rawPassword = user.getPassword() == null ? null : user.getPassword().trim();

        if (email == null || rawPassword == null || rawPassword.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body("Email and password are required.");
        }

        // Fetch latest user by email (handles duplicates gracefully)
        List<User> users = repo.findAllByEmailIgnoreCase(email);
        if (users.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .header("message", "Invalid email or password")
                    .body("Invalid Credentials");
        }

        User dbUser = users.get(0); // use most recently created

        String storedPassword = dbUser.getPassword();
        boolean passwordMatches = false;

        if (storedPassword != null) {
                // Case 1: Stored password is BCrypt-hashed
            if (storedPassword.startsWith("$2a$") || storedPassword.startsWith("$2b$") || storedPassword.startsWith("$2y$")) {
                passwordMatches = passwordEncoder.matches(rawPassword, storedPassword);
            } else {
                // Case 2: Stored password is plain text
                passwordMatches = rawPassword.equals(storedPassword);
                if (passwordMatches) {
                    // Migrate to BCrypt: re-encode and save
                    dbUser.setPassword(passwordEncoder.encode(rawPassword));
                    repo.save(dbUser);
                }
            }
        }

        if (!passwordMatches) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .header("message", "Invalid email or password")
                    .body("Invalid Credentials");
        }

        if (dbUser.getRole() == null) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("User role is not configured. Please contact admin.");
        }

        String token = jwtUtil.generateToken(dbUser.getEmail(), dbUser.getRole().name(), dbUser.getUserId());
        return ResponseEntity
                .ok()
                .header("message", "Login successful")
                .body(token);
    }

    private String normalizeEmail(String email) {
        if (email == null) return null;
        return email.trim().toLowerCase();
    }

    private void validatePassword(String password) {
        if (password == null || !password.matches(STRONG_PASSWORD_REGEX)) {
            throw new ValidationException(
                "Password must be at least 8 characters and include uppercase, lowercase, number, and special character."
            );
        }
    }
}
