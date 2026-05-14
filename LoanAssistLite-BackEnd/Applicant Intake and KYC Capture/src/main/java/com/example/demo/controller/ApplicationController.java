package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.ApplicationDTO;
import com.example.demo.dto.RequiredResponseDTO;
import com.example.demo.service.ApplicationService;

@RestController 
@RequestMapping("/loanAssistLite/applications")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    // CREATE NEW APPLICATION
    @PostMapping("/newApplication")
    @AuditableAction(action = "APPLICATION_CREATED", resource = "APPLICATION")
    public ResponseEntity<ApplicationDTO> createApplication(@RequestBody ApplicationDTO dto)
    {
        ApplicationDTO created = applicationService.createNewApplication(dto);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(created);
    }

    // FETCH BY APPLICATION ID
    @GetMapping("applicationId/{applicationId}")
    public ResponseEntity<ApplicationDTO> getApplicationById(@PathVariable Long applicationId) 
    {
        ApplicationDTO application =  applicationService.fetchByApplicationId(applicationId);
        return ResponseEntity.ok(application);
    }

    // FETCH ALL APPLICATIONS
    @GetMapping("/allApplications")
    public ResponseEntity<List<RequiredResponseDTO>> getAllApplications() {
        List<RequiredResponseDTO> list =  applicationService.fetchAllApplications();
        return ResponseEntity.ok(list);
    }
    

    // UPDATE APPLICATION
    @PutMapping("update/{applicationId}")
    @AuditableAction(action = "APPLICATION_UPDATED", resource = "APPLICATION")
    public ResponseEntity<ApplicationDTO> updateApplication(
            @PathVariable Long applicationId,
            @RequestBody ApplicationDTO dto) {
        ApplicationDTO updated = applicationService.updateApplication(applicationId, dto);
        return ResponseEntity.ok(updated);
    }

    // DELETE APPLICATION
    @DeleteMapping("delete/{applicationId}")
    @AuditableAction(action = "APPLICATION_DELETED", resource = "APPLICATION")
    public ResponseEntity<String> deleteApplication(@PathVariable Long applicationId) {
        String response = applicationService.deleteApplication(applicationId);
        return ResponseEntity.ok(response);
    }

    // UPDATE STATUS
    @PutMapping("updateStatus/{applicationId}/status/{status}")
    @AuditableAction(action = "APPLICATION_STATUS_UPDATED", resource = "APPLICATION")
    public ResponseEntity<ApplicationDTO> updateStatus(
            @PathVariable Long applicationId,
            @PathVariable String status) {
        ApplicationDTO updated = applicationService.updateStatus(applicationId, status);
        return ResponseEntity.ok(updated);
    }

    // FIND BY STATUS
    @GetMapping("/status/{status}")
    public ResponseEntity<List<ApplicationDTO>> findByStatus( @PathVariable String status) {
        List<ApplicationDTO> list = applicationService.findByStatus(status);
        return new ResponseEntity<>(list, HttpStatus.OK); 
    }

    // FIND BY APPLICANT ID
    @GetMapping("/applicantId/{applicantId}")
    public ResponseEntity<List<RequiredResponseDTO>> findByApplicantId(
            @PathVariable Long applicantId) {
        List<RequiredResponseDTO> list = applicationService.findByApplicantId(applicantId);
        return ResponseEntity.ok(list);
    }

    // FIND BY PRODUCT ID
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<RequiredResponseDTO>> findByProductId(@PathVariable Long productId) {

        List<RequiredResponseDTO> list =
                applicationService.findByProductId(productId);
        return ResponseEntity.ok(list);
    }

    /* ============================
       SUBMIT APPLICATION
       ============================ */
    @PutMapping("/{applicationId}/submit")
    @AuditableAction(action = "APPLICATION_SUBMITTED", resource = "APPLICATION")
    public ResponseEntity<ApplicationDTO> submitApplication(
            @PathVariable Long applicationId) {

        ApplicationDTO submitted =
                applicationService.submitApplication(applicationId);

        return ResponseEntity.ok(submitted);
    }
    
    
//    ====================================================>
    @GetMapping("/{applicationId}/allDetails")
    public ResponseEntity<RequiredResponseDTO> getFullApplicationDetails(
            @PathVariable Long applicationId) {
        RequiredResponseDTO response =
                applicationService.fetchFullApplicationDetails(applicationId);
        return ResponseEntity.ok(response);
    }    
}