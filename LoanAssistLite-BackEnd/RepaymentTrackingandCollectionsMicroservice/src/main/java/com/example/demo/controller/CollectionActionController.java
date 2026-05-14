package com.example.demo.controller;

import com.example.demo.dto.CollectionActionDto;
import com.example.demo.service.CollectionActionService;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/loanAssistLite/api/collection-actions")
public class CollectionActionController {

    private final CollectionActionService service;

    public CollectionActionController(CollectionActionService service) {
        this.service = service;
    }

    // ✅ CREATE
    @PostMapping("/createCollectionAction")
    public ResponseEntity<Map<String, Object>> createAction(
            @RequestBody CollectionActionDto dto) {

        service.createAction(dto); // ✅ still saving data

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Collection action created successfully");

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // ✅ FETCH ALL
    @GetMapping("/fetchAllCollectionActions")
    public ResponseEntity<Map<String, Object>> getAllActions() {

        List<CollectionActionDto> actions = service.getAllActions();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All collection actions fetched successfully");
        response.put("data", actions);

        return ResponseEntity.ok(response);
    }

    // ✅ UPDATE
    @PutMapping("/updateCollectionAction/{actionId}")
    public ResponseEntity<Map<String, Object>> updateAction(
            @PathVariable Long actionId,
            @RequestBody CollectionActionDto dto) {

        CollectionActionDto updatedAction = service.updateAction(actionId, dto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Collection action updated successfully with ID: " + actionId);
        response.put("data", updatedAction);

        return ResponseEntity.ok(response);
    }

    // ✅ FETCH BY ID
    @GetMapping("/fetchCollectionActionById/{actionId}")
    public ResponseEntity<Map<String, Object>> getActionById(
            @PathVariable Long actionId) {

        CollectionActionDto action = service.getActionById(actionId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Collection action fetched successfully with ID: " + actionId);
        response.put("data", action);

        return ResponseEntity.ok(response);
    }

    // ✅ FETCH BY LOAN ID
    @GetMapping("/fetchCollectionActionsByLoanId/{loanId}")
    public ResponseEntity<Map<String, Object>> getActionsByLoanId(
            @PathVariable Long loanId) {

        List<CollectionActionDto> actions = service.getActionsByLoanId(loanId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Collection actions fetched successfully for Loan ID: " + loanId);
        response.put("data", actions);

        return ResponseEntity.ok(response);
    }

    // ✅ FETCH BY ACTION TYPE
    @GetMapping("/fetchCollectionActionsByType/{actionType}")
    public ResponseEntity<Map<String, Object>> getActionsByActionType(
            @PathVariable String actionType) {

        List<CollectionActionDto> actions = service.getActionsByActionType(actionType);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Collection actions fetched successfully for Action Type: " + actionType);
        response.put("data", actions);

        return ResponseEntity.ok(response);
    }

    // ✅ DELETE
    @DeleteMapping("/deleteCollectionAction/{actionId}")
    public ResponseEntity<Map<String, Object>> deleteAction(
            @PathVariable Long actionId) {

        service.deleteAction(actionId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Collection action deleted successfully with ID: " + actionId);

        return ResponseEntity.ok(response);
    }
}