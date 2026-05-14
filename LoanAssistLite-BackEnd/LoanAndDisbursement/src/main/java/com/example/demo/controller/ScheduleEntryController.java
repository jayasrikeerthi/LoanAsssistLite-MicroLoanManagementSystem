package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.DTO.ScheduleEntryDTO;
import com.example.demo.DTO.ScheduleEntryResponseDTO;
import com.example.demo.audit.AuditableAction;
import com.example.demo.service.ScheduleEntryService;

@RestController
@RequestMapping("/loanAssistLite/schedules")
public class ScheduleEntryController {

    @Autowired
    private ScheduleEntryService scheduleEntryService;

    /* ============================
       CREATE SCHEDULE ENTRY
       ============================ */
    @PostMapping("/new")
    @AuditableAction(action = "SCHEDULE_CREATED", resource = "SCHEDULE")
    public ResponseEntity<Map<String, String>> createSchedule(
            @Valid @RequestBody ScheduleEntryDTO dto) {

        scheduleEntryService.createSchedule(dto);

        Map<String, String> response = new LinkedHashMap<>();
        response.put("message", "Schedule entry created successfully");

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    /* ============================
       FETCH BY ID
       ============================ */
    @GetMapping("/{scheduleId}")
    public ResponseEntity<Map<String, Object>> getScheduleById(
            @PathVariable Long scheduleId) {

        ScheduleEntryResponseDTO result =
                scheduleEntryService.getScheduleById(scheduleId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Schedule entry fetched successfully");
        response.put("data", result);

        return ResponseEntity.ok(response);
    }

    /* ============================
       FETCH ALL
       ============================ */
    @GetMapping("/all")
    public ResponseEntity<Map<String, Object>> getAllSchedules() {

        List<ScheduleEntryResponseDTO> list =
                scheduleEntryService.getAllSchedules();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "All schedules fetched successfully");
        response.put("data", list);

        return ResponseEntity.ok(response);
    }

    /* ============================
       FETCH BY LOAN ID
       ============================ */
    @GetMapping("/loan/{loanId}")
    public ResponseEntity<Map<String, Object>> getSchedulesByLoanId(
            @PathVariable Long loanId) {

        List<ScheduleEntryResponseDTO> list =
                scheduleEntryService.getSchedulesByLoanId(loanId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(
                "message",
                "Schedules fetched successfully for loan ID: " + loanId);
        response.put("data", list);

        return ResponseEntity.ok(response);
    }

    /* ============================
       UPDATE SCHEDULE
       ============================ */
    @PutMapping("/{scheduleId}")
    @AuditableAction(action = "SCHEDULE_UPDATED", resource = "SCHEDULE")
    public ResponseEntity<Map<String, Object>> updateSchedule(
            @PathVariable Long scheduleId,
            @RequestBody ScheduleEntryDTO dto) {

        ScheduleEntryDTO updated =
                scheduleEntryService.updateSchedule(scheduleId, dto);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message",
                "Schedule updated successfully with ID: " + scheduleId);
        response.put("data", updated);

        return ResponseEntity.ok(response);
    }

    /* ============================
       DELETE SCHEDULE
       ============================ */
    @DeleteMapping("/{scheduleId}")
    @AuditableAction(action = "SCHEDULE_DELETED", resource = "SCHEDULE")
    public ResponseEntity<Map<String, Object>> deleteSchedule(
            @PathVariable Long scheduleId) {

        scheduleEntryService.deleteSchedule(scheduleId);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put(
                "message",
                "Schedule entry deleted successfully with ID: " + scheduleId);

        return ResponseEntity.ok(response);
    }
}
