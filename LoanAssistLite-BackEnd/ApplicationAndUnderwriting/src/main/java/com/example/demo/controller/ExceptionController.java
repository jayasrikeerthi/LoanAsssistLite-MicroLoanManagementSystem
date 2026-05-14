package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.ExceptionDTO;
import com.example.demo.service.ExceptionEntityService;

@RestController
@RequestMapping("/loanAssistLite/exceptions")
public class ExceptionController {

    @Autowired
    private ExceptionEntityService service;

    /* ===================== CREATE ===================== */

    // ✅ CREATE → ONLY MESSAGE
    @PostMapping("/createExceptions")
    @AuditableAction(action = "EXCEPTION_CREATED", resource = "EXCEPTION")
    public ResponseEntity<Map<String, Object>> create(
            @RequestBody ExceptionDTO dto) {

        service.createException(dto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Exception record has been created successfully.");

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /* ===================== FETCH ===================== */

    @GetMapping("/fetchExceptionsByExceptionID/{id}")
    public ResponseEntity<Map<String, Object>> getById(
            @PathVariable Long id) {

        ExceptionDTO result = service.getExceptionById(id);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Exception details retrieved successfully.");
        response.put("data", result);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/fetchAllExceptions")
    public ResponseEntity<Map<String, Object>> getAll() {

        List<ExceptionDTO> list = service.getAllExceptions();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All exception records retrieved successfully.");
        response.put("data", list);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    /* ===================== UPDATE ===================== */

    @PutMapping("/{id}")
    @AuditableAction(action = "EXCEPTION_UPDATED", resource = "EXCEPTION")
    public ResponseEntity<Map<String, Object>> update(
            @PathVariable Long id,
            @RequestBody ExceptionDTO dto) {

        ExceptionDTO updated = service.updateException(id, dto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Exception record has been updated successfully.");
        response.put("data", updated);

        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    /* ===================== DELETE ===================== */

    // ✅ DELETE → ONLY MESSAGE (already correct)
    @DeleteMapping("/{id}")
    @AuditableAction(action = "EXCEPTION_DELETED", resource = "EXCEPTION")
    public ResponseEntity<Map<String, Object>> delete(
            @PathVariable Long id) {

        service.deleteException(id);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Exception record has been deleted successfully.");

        return new ResponseEntity<>(response, HttpStatus.OK);
    }
}
