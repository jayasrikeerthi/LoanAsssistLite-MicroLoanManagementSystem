package com.example.demo.controller;

import com.example.demo.dto.PaymentDto;
import com.example.demo.service.PaymentService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/loanAssistLite/api/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    // ✅ CREATE (POST)
    @PostMapping("/createPayment")
    public ResponseEntity<Map<String, Object>> recordPayment(
            @RequestBody PaymentDto paymentDto) {

        PaymentDto savedPayment = paymentService.recordPayment(paymentDto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Payment created successfully");
        response.put("data", savedPayment);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // ✅ READ BY LOAN ID (GET)
    @GetMapping("/fetchPaymentsByLoanId/{loanId}")
    public ResponseEntity<Map<String, Object>> getPaymentsByLoanId(
            @PathVariable Long loanId) {

        List<PaymentDto> payments = paymentService.getPaymentsByLoanId(loanId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Payments fetched successfully for Loan ID: " + loanId);
        response.put("data", payments);

        return ResponseEntity.ok(response);
    }

    // ✅ READ BY ID (GET)
    @GetMapping("/fetchPaymentById/{paymentId}")
    public ResponseEntity<Map<String, Object>> getPaymentById(
            @PathVariable Long paymentId) {

        PaymentDto payment = paymentService.getPaymentById(paymentId);

        if (payment == null) {
            return ResponseEntity.notFound().build();
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Payment fetched successfully with ID: " + paymentId);
        response.put("data", payment);

        return ResponseEntity.ok(response);
    }

    // ✅ READ ALL (GET)
    @GetMapping("/fetchAllPayments")
    public ResponseEntity<Map<String, Object>> getAllPayments() {

        List<PaymentDto> payments = paymentService.getAllPayments();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All payments fetched successfully");
        response.put("data", payments);

        return ResponseEntity.ok(response);
    }

    // ✅ UPDATE (PUT)
    @PutMapping("/updatePayment/{paymentId}")
    public ResponseEntity<Map<String, Object>> updatePayment(
            @PathVariable Long paymentId,
            @RequestBody PaymentDto paymentDto) {

        PaymentDto updatedPayment =
                paymentService.updatePayment(paymentId, paymentDto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Payment updated successfully with ID: " + paymentId);
        response.put("data", updatedPayment);

        return ResponseEntity.ok(response);
    }

    // ✅ DELETE (DELETE)
    @DeleteMapping("/deletePayment/{paymentId}")
    public ResponseEntity<Map<String, Object>> deletePayment(
            @PathVariable Long paymentId) {

        paymentService.deletePayment(paymentId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Payment deleted successfully with ID: " + paymentId);

        return ResponseEntity.ok(response);
    }
}