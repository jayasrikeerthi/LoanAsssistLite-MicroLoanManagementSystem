package com.example.demo.controller;   
import com.example.demo.dto.DelinquencyRecordDto;
import com.example.demo.service.DelinquencyRecordService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/loanAssistLite/api/delinquency-records")
public class DelinquencyRecordController {

    @Autowired
    private DelinquencyRecordService delinquencyRecordService;

    // ✅ CREATE (POST)
    @PostMapping("/createDelinquencyRecord")
    public ResponseEntity<Map<String, Object>> createDelinquencyRecord(
            @RequestBody DelinquencyRecordDto delinquencyRecordDto) {

        DelinquencyRecordDto savedRecord =
                delinquencyRecordService.createDelinquencyRecord(delinquencyRecordDto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Delinquency record created successfully");
        response.put("data", savedRecord);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
}

    // ✅ READ ALL (GET)
    @GetMapping("/fetchAllDelinquencyRecords")
    public ResponseEntity<Map<String, Object>> getAllDelinquencyRecords() {

        List<DelinquencyRecordDto> records =
                delinquencyRecordService.getAllDelinquencyRecords();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All delinquency records fetched successfully");
        response.put("data", records);

        return ResponseEntity.ok(response);
    }

    // ✅ READ BY ID (GET)
    @GetMapping("/fetchDelinquencyRecordById/{delinquencyId}")
    public ResponseEntity<Map<String, Object>> getDelinquencyRecordById(
            @PathVariable Long delinquencyId) {

        DelinquencyRecordDto record =
                delinquencyRecordService.getDelinquencyRecordById(delinquencyId);

        if (record == null) {
            return ResponseEntity.notFound().build();
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Delinquency record fetched successfully with ID: " + delinquencyId);
        response.put("data", record);

        return ResponseEntity.ok(response);
    }

    // ✅ READ BY LOAN ID (GET)
    @GetMapping("/fetchDelinquencyRecordsByLoanId/{loanId}")
    public ResponseEntity<Map<String, Object>> getDelinquencyRecordsByLoanId(
            @PathVariable Long loanId) {

        List<DelinquencyRecordDto> records =
                delinquencyRecordService.getDelinquencyRecordsByLoanId(loanId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Delinquency records fetched successfully for Loan ID: " + loanId);
        response.put("data", records);

        return ResponseEntity.ok(response);
    }

    // ✅ UPDATE (PUT)
    @PutMapping("/updateDelinquencyRecord/{delinquencyId}")
    public ResponseEntity<Map<String, Object>> updateDelinquencyRecord(
            @PathVariable Long delinquencyId,
            @RequestBody DelinquencyRecordDto delinquencyRecordDto) {

        DelinquencyRecordDto updatedRecord =
                delinquencyRecordService.updateDelinquencyRecord(delinquencyId, delinquencyRecordDto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Delinquency record updated successfully with ID: " + delinquencyId);
        response.put("data", updatedRecord);

        return ResponseEntity.ok(response);
    }

    // ✅ DELETE (DELETE)
    @DeleteMapping("/deleteDelinquencyRecord/{delinquencyId}")
    public ResponseEntity<Map<String, Object>> deleteDelinquencyRecord(
            @PathVariable Long delinquencyId) {

        delinquencyRecordService.deleteDelinquencyRecord(delinquencyId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Delinquency record deleted successfully with ID: " + delinquencyId);

        return ResponseEntity.ok(response);
    }
}
