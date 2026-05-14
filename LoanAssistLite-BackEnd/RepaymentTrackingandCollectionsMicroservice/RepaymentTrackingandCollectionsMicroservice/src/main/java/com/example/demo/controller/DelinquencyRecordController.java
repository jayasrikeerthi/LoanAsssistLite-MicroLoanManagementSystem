package com.example.demo.controller;

import com.example.demo.dto.DelinquencyRecordDto;
import com.example.demo.service.DelinquencyRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delinquency-records")
public class DelinquencyRecordController {

    @Autowired
    private DelinquencyRecordService delinquencyRecordService;

    @PostMapping
    public ResponseEntity<DelinquencyRecordDto> createDelinquencyRecord(@RequestBody DelinquencyRecordDto delinquencyRecordDto) {
        DelinquencyRecordDto savedRecord = delinquencyRecordService.createDelinquencyRecord(delinquencyRecordDto);
        return new ResponseEntity<>(savedRecord, HttpStatus.CREATED);
    }

    @GetMapping("/loan/{loanId}")
    public ResponseEntity<List<DelinquencyRecordDto>> getDelinquencyRecordsByLoanId(@PathVariable Long loanId) {
        List<DelinquencyRecordDto> records = delinquencyRecordService.getDelinquencyRecordsByLoanId(loanId);
        return new ResponseEntity<>(records, HttpStatus.OK);
    }

    @GetMapping("/{delinquencyId}")
    public ResponseEntity<DelinquencyRecordDto> getDelinquencyRecordById(@PathVariable Long delinquencyId) {
        DelinquencyRecordDto record = delinquencyRecordService.getDelinquencyRecordById(delinquencyId);
        if (record != null) {
            return new ResponseEntity<>(record, HttpStatus.OK);
        } else {
            return new ResponseEntity<>(HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping
    public ResponseEntity<List<DelinquencyRecordDto>> getAllDelinquencyRecords() {
        List<DelinquencyRecordDto> records = delinquencyRecordService.getAllDelinquencyRecords();
        return new ResponseEntity<>(records, HttpStatus.OK);
    }
}