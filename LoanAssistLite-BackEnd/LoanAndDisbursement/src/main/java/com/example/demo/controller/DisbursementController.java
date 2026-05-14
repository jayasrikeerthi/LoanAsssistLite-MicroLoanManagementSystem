package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.DTO.DisbursementDTO;
import com.example.demo.DTO.DisbursementResponseDTO;
import com.example.demo.service.DisbursementService;

@RestController
@RequestMapping("/loanAssistLite/disbursements")
public class DisbursementController {

    @Autowired
    private DisbursementService disbursementService;

    /* ============================
       CREATE DISBURSEMENT
       ============================ */
    @PostMapping("/new")
    public ResponseEntity<Map<String, String>> createDisbursement(
            @Valid @RequestBody DisbursementDTO dto) {

        disbursementService.createDisbursement(dto);

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Disbursement created successfully");

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /* ============================
       FETCH BY ID
       ============================ */
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getDisbursementById(
            @PathVariable Long id) {

        DisbursementResponseDTO result =
                disbursementService.getDisbursementById(id);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Disbursement fetched successfully");
        response.put("data", result);

        return ResponseEntity.ok(response);
    }

    /* ============================
       FETCH ALL
       ============================ */
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllDisbursements() {

        List<DisbursementResponseDTO> list =
                disbursementService.getAllDisbursements();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All disbursements fetched successfully");
        response.put("data", list);

        return ResponseEntity.ok(response);
    }

    /* ============================
       FETCH BY LOAN ID
       ============================ */
    @GetMapping("/loan/{loanId}")
    public ResponseEntity<Map<String, Object>> getDisbursementsByLoanId(
            @PathVariable Long loanId) {

        List<DisbursementResponseDTO> list =
                disbursementService.getDisbursementsByLoanId(loanId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(
                "message",
                "Disbursements fetched successfully for loan ID: " + loanId);
        response.put("data", list);

        return ResponseEntity.ok(response);
    }

    /* ============================
       FETCH BY METHOD
       ============================ */
    @GetMapping("/method/{method}")
    public ResponseEntity<Map<String, Object>> getDisbursementsByMethod(
            @PathVariable String method) {

        List<DisbursementResponseDTO> list =
                disbursementService.getDisbursementsByMethod(method);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(
                "message",
                "Disbursements fetched successfully for method: " + method);
        response.put("data", list);

        return ResponseEntity.ok(response);
    }

    /* ============================
       UPDATE DISBURSEMENT
       ============================ */
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateDisbursement(
            @PathVariable Long id,
            @RequestBody DisbursementDTO dto) {

        DisbursementDTO updated =
                disbursementService.updateDisbursement(id, dto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message",
                "Disbursement updated successfully with ID: " + id);
        response.put("data", updated);

        return ResponseEntity.ok(response);
    }

    /* ============================
       DELETE DISBURSEMENT
       ============================ */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteDisbursement(
            @PathVariable Long id) {

        disbursementService.deleteDisbursement(id);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(
                "message",
                "Disbursement deleted successfully with ID: " + id);

        return ResponseEntity.ok(response);
    }
}
