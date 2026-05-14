package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;



import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.DTO.LoanDTO;
import com.example.demo.DTO.LoanRequiredResponseDTO;
import com.example.demo.audit.AuditableAction;
import com.example.demo.service.LoanService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/loanAssistLite/loans")
public class LoanController {

    @Autowired
    private LoanService loanService;

    /* ============================
       CREATE LOAN
       ============================ */
    @PostMapping("/new")
    @AuditableAction(action = "LOAN_CREATED", resource = "LOAN")
    public ResponseEntity<Map<String, String>> createLoan(
            @Valid @RequestBody LoanDTO dto) {

        loanService.createLoan(dto);

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Loan created successfully");

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /* ============================
       FETCH LOAN BY ID
       ============================ */
    @GetMapping("/{loanId}")
    public ResponseEntity<Map<String, Object>> getLoanById(
            @PathVariable Long loanId) {

        LoanRequiredResponseDTO result =
                loanService.fetchLoanById(loanId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Loan fetched successfully");
        response.put("data", result);

        return ResponseEntity.ok(response);
    }

    /* ============================
       FETCH ALL LOANS
       ============================ */
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllLoans() {

        List<LoanRequiredResponseDTO> list =
                loanService.fetchAllLoans();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All loans fetched successfully");
        response.put("data", list);

        return ResponseEntity.ok(response);
    }

    /* ============================
       FETCH BY APPLICATION ID
       ============================ */
    @GetMapping("/application/{applicationId}")
    public ResponseEntity<Map<String, Object>> getLoansByApplicationId(
            @PathVariable Long applicationId) {

        List<LoanRequiredResponseDTO> list =
                loanService.fetchByApplicationId(applicationId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message",
                "Loans fetched successfully for application ID: " + applicationId);
        response.put("data", list);

        return ResponseEntity.ok(response);
    }

    /* ============================
       FETCH BY PRODUCT ID
       ============================ */
    @GetMapping("/product/{productId}")
    public ResponseEntity<Map<String, Object>> getLoansByProductId(
            @PathVariable Long productId) {

        List<LoanRequiredResponseDTO> list =
                loanService.fetchByProductId(productId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message",
                "Loans fetched successfully for product ID: " + productId);
        response.put("data", list);

        return ResponseEntity.ok(response);
    }

   

    /* ============================
       UPDATE LOAN STATUS
       ============================ */
    @PutMapping("/{loanId}/status/{status}")
    @AuditableAction(action = "LOAN_STATUS_UPDATED", resource = "LOAN")
    public ResponseEntity<Map<String, Object>> updateLoanStatus(
            @PathVariable Long loanId,
            @PathVariable String status) {

        LoanDTO updatedLoan =
                loanService.updateLoanStatus(loanId, status);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message",
                "Loan status updated successfully for ID: " + loanId);
        response.put("data", updatedLoan);

        return ResponseEntity.ok(response);
    }
    
 // ✅ ADD ONLY – UPDATE ANY LOAN FIELD
    @PutMapping("/{loanId}/update")
    @AuditableAction(action = "LOAN_UPDATED", resource = "LOAN")
    public ResponseEntity<Map<String, Object>> updateLoanAnyField(
            @PathVariable Long loanId,
            @Valid @RequestBody LoanDTO dto) {

        LoanDTO updatedLoan = loanService.updateLoanAnyField(loanId, dto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Loan updated successfully");
        response.put("data", updatedLoan);

        return ResponseEntity.ok(response);
    }

    /* ============================
       DELETE LOAN
       ============================ */
    @DeleteMapping("/{loanId}")
    public ResponseEntity<Map<String, Object>> deleteLoan(
            @PathVariable Long loanId) {

        String msg = loanService.deleteLoan(loanId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", msg);

        return ResponseEntity.ok(response);
    }
}
