package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.UnderwritingChecklistDTO;
import com.example.demo.service.UnderwritingChecklistService;

@RestController
@RequestMapping("/loanAssistLite/underwriting-checklists")
public class UnderwritingChecklistController {

    @Autowired
    private UnderwritingChecklistService service;

    /* ================= CREATE ================= */

    // ✅ CREATE → ONLY MESSAGE
    @PostMapping("/createUnderWriting-Checklists")
    @AuditableAction(action = "UNDERWRITING_CHECKLIST_CREATED", resource = "UNDERWRITING_CHECKLIST")
    public ResponseEntity<Map<String, Object>> create(
            @RequestBody UnderwritingChecklistDTO dto) {

        service.createChecklist(dto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Underwriting checklist has been created successfully.");

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /* ================= UPDATE ================= */

    @PutMapping("/updateUnderWriting-Checklists/{id}")
    @AuditableAction(action = "UNDERWRITING_CHECKLIST_UPDATED", resource = "UNDERWRITING_CHECKLIST")
    public ResponseEntity<Map<String, Object>> update(
            @PathVariable Long id,
            @RequestBody UnderwritingChecklistDTO dto) {

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Underwriting checklist has been updated successfully.");
        response.put("data", service.updateChecklist(id, dto));

        return ResponseEntity.ok(response);
    }

    /* ================= READ ================= */

    // READ by ID
    @GetMapping("/getByIdUnderWriting-Checklists/{id}")
    public ResponseEntity<Map<String, Object>> getById(
            @PathVariable Long id) {

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Underwriting checklist details retrieved successfully.");
        response.put("data", service.getChecklistById(id));

        return ResponseEntity.ok(response);
    }

    // READ ALL (aggregated)
    @GetMapping("/fetchAllUnderWriting-Checklists")
    public ResponseEntity<Map<String, Object>> getAllAggregated() {

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All underwriting checklists retrieved successfully.");
        response.put("data", service.getAllAggregatedUnderwriting());

        return ResponseEntity.ok(response);
    }

    // READ by APPLICATION
    @GetMapping("/application/{applicationId}")
    public ResponseEntity<Map<String, Object>> getByApplicationId(
            @PathVariable Long applicationId) {

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Underwriting details for the given application retrieved successfully.");
        response.put("data", service.getApplicationUnderwritingResponse(applicationId));

        return ResponseEntity.ok(response);
    }

    /* ================= DELETE ================= */

    // ✅ DELETE → ONLY MESSAGE (already correct)
    @DeleteMapping("/{id}")
    @AuditableAction(action = "UNDERWRITING_CHECKLIST_DELETED", resource = "UNDERWRITING_CHECKLIST")
    public ResponseEntity<Map<String, Object>> delete(
            @PathVariable Long id) {

        service.deleteChecklist(id);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Underwriting checklist has been deleted successfully.");

        return ResponseEntity.ok(response);
    }
}
