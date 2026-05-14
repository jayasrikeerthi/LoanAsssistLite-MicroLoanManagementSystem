package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.ReportDto;
import com.example.demo.service.ReportService;

@RestController
@RequestMapping("/loanAssistLite/report")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @PostMapping("/add")
    public ResponseEntity<String> createReport(@RequestBody ReportDto dto) {
        ReportDto created = reportService.createReport(dto);
        return new ResponseEntity<>("Report with id " + created.getReportId() + " has been created successfully", HttpStatus.CREATED);
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<String> updateReport(@PathVariable Long id, @RequestBody ReportDto dto) {
        reportService.updateReport(id, dto);
        return ResponseEntity.ok("Report with id " + id + " has been updated successfully");
    }

    @GetMapping("/{id}")
    public ResponseEntity<ReportDto> getReportById(@PathVariable Long id) {
        return ResponseEntity.ok(reportService.getReportById(id));
    }

    @GetMapping("/all")
    public ResponseEntity<List<ReportDto>> getAllReports() {
        return ResponseEntity.ok(reportService.getAllReports());
    }

    @GetMapping("/scope/{scope}")
    public ResponseEntity<List<ReportDto>> getByScope(@PathVariable String scope) {
        return ResponseEntity.ok(reportService.getReportsByScope(scope));
    }

    @GetMapping("/loan-details/{scope}")
    public ResponseEntity<List<Map<String, Object>>> getLoanDetailsByScope(
            @PathVariable String scope,
            @RequestParam(required = false) String parameters) {
        List<Map<String, Object>> loanDetails = reportService.getLoanDetailsByScope(scope, parameters);
        return ResponseEntity.ok(loanDetails);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<String> deleteReport(@PathVariable Long id) {
        reportService.deleteReport(id);
        return ResponseEntity.ok("Report deleted successfully");
    }
}