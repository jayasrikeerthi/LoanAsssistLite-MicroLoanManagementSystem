package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.ApplicationDecisionresponseDTO;
import com.example.demo.dto.DecisionDTO;
import com.example.demo.service.DecisionService;

@RestController
@RequestMapping("/loanAssistLite/decisions")
public class DecisionController {

    @Autowired
    private DecisionService decisionService;

    /* ===================== CREATE ===================== */

    // ✅ Create a new decision → ONLY MESSAGE
    @PostMapping("/createDecisions")
    @AuditableAction(action = "DECISION_CREATED", resource = "DECISION")
    public ResponseEntity<Map<String, Object>> createDecision(
            @RequestBody DecisionDTO decisionDTO) {

        decisionService.createDecision(decisionDTO);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Decision has been created successfully.");

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /* ===================== FETCH ===================== */

    // ✅ Fetch decision by decision ID (with application details)
    @GetMapping("/fetchDecisionByDecisionID/{decisionId}")
    public ResponseEntity<Map<String, Object>> fetchByDecisionId(
            @PathVariable Long decisionId) {

        ApplicationDecisionresponseDTO result =
                decisionService.fetchByDecisionId(decisionId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Decision details retrieved successfully.");
        response.put("data", result);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ Fetch decision by application ID (with application details)
    @GetMapping("/application/{applicationId}")
    public ResponseEntity<Map<String, Object>> fetchByApplicationId(
            @PathVariable Long applicationId) {

        ApplicationDecisionresponseDTO result =
                decisionService.fetchDecisionByApplicationId(applicationId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Decision details for the given application retrieved successfully.");
        response.put("data", result);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ Fetch all decisions (with application details)
    @GetMapping("/fetchAllDecisions")
    public ResponseEntity<Map<String, Object>> fetchAllDecisions() {

        List<ApplicationDecisionresponseDTO> list =
                decisionService.fetchAllDecisions();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All decisions retrieved successfully.");
        response.put("data", list);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    // ✅ Fetch decisions by type (APPROVED / REJECTED / PENDING)
    @GetMapping("/type/{decisionType}")
    public ResponseEntity<Map<String, Object>> fetchDecisionsByType(
            @PathVariable String decisionType) {

        List<DecisionDTO> list =
                decisionService.fetchDecisionsByType(decisionType);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Decisions filtered by type retrieved successfully.");
        response.put("data", list);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    /* ===================== UPDATE ===================== */

    // ✅ Update an existing decision (MESSAGE + DATA stays)
    @PutMapping("/{decisionId}")
    @AuditableAction(action = "DECISION_UPDATED", resource = "DECISION")
    public ResponseEntity<Map<String, Object>> updateDecision(
            @PathVariable Long decisionId,
            @RequestBody DecisionDTO decisionDTO) {

        DecisionDTO updated =
                decisionService.updateDecision(decisionId, decisionDTO);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Decision has been updated successfully.");
        response.put("data", updated);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    /* ===================== DELETE ===================== */

    // ✅ Delete a decision → ONLY MESSAGE
    @DeleteMapping("/{decisionId}")
    @AuditableAction(action = "DECISION_DELETED", resource = "DECISION")
    public ResponseEntity<Map<String, Object>> deleteDecision(
            @PathVariable Long decisionId) {

        decisionService.deleteDecision(decisionId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Decision has been deleted successfully.");

        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}
