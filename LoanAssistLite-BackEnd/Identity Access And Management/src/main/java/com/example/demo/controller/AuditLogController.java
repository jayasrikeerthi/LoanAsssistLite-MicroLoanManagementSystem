package com.example.demo.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.AuditLogDTO;
import com.example.demo.dto.AuditLogResponseDTO;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.AuditLogService;

@RestController // Marks this as a REST API controller (returns JSON responses).
@RequestMapping("/loanAssistLite/AuditLog") // All endpoints start with this base path.
public class AuditLogController {

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private UserRepository userRepository;

    /* =====================================================
       CREATE AUDIT LOG
       ===================================================== */
    @PostMapping("/new")
    public ResponseEntity<Map<String, Object>> createAuditLog(@RequestBody AuditLogDTO dto)
     {
            // Get the currently logged-in user's email from Spring Security (SecurityContextHolder)
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null) {
                String email = authentication.getName();  // This will be the email (subject from JWT)
                
                // Looks up the user in DB to get their userId by email..
                List<User> users = userRepository.findAllByEmailIgnoreCase(email);
                if (!users.isEmpty()) {
                    User authenticatedUser = users.get(0);
                    dto.setUserId(authenticatedUser.getUserId());  // Sets userId in the DTO so the log is tied to the actual actor.
                }
        }

        AuditLogDTO created = auditLogService.createNewLog(dto); // to save

        AuditLogResponseDTO auditLog =
                auditLogService.fetchByLogId(created.getAuditId());
                // Fetches the saved log back with fetchByLogId.

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Audit log created successfully");
        response.put("data", auditLog);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /* =====================================================
       FETCH ALL AUDIT LOGS
       ===================================================== */
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllAuditLogs() {

        List<AuditLogResponseDTO> logs =
                auditLogService.fetchAllLogs();

        Map<String, Object> response = new HashMap<>();
        response.put("message", "All audit logs fetched successfully");
        response.put("count", logs.size());
        response.put("data", logs);

        return ResponseEntity.ok(response);
    }

    /* =====================================================
       FETCH AUDIT LOG BY ID
       ===================================================== */
    @GetMapping("/AuditLogId/{id}")
    public ResponseEntity<Map<String, Object>> getAuditLogById(
            @PathVariable Long id) {

        AuditLogResponseDTO log =
                auditLogService.fetchByLogId(id);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Audit log fetched successfully");
        response.put("data", log);

        return ResponseEntity.ok(response);
    }

    /* =====================================================
       FETCH AUDIT LOGS BY USER ID
       ===================================================== */
    @GetMapping("/userId/{userId}")
    public ResponseEntity<Map<String, Object>> getAuditLogsByUserId(
            @PathVariable Long userId) {

        List<AuditLogResponseDTO> logs =
                auditLogService.fetchByUserId(userId);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Audit logs fetched by user successfully");
        response.put("count", logs.size());
        response.put("data", logs);

        return ResponseEntity.ok(response);
    }

    /* =====================================================
       FETCH AUDIT LOGS BY ACTION
       ===================================================== */
    @GetMapping("/action/{action}")
    public ResponseEntity<Map<String, Object>> getAuditLogsByAction(
            @PathVariable String action) {

        List<AuditLogResponseDTO> logs =
                auditLogService.fetchByAction(action);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Audit logs fetched by action successfully");
        response.put("action", action);
        response.put("count", logs.size());
        response.put("data", logs);

        return ResponseEntity.ok(response);
    }

}