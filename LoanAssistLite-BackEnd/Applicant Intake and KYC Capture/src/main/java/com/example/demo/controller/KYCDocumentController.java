package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.KYCDocumentDTO;
import com.example.demo.entity.KYCDocument.DocType;
import com.example.demo.service.KYCDocumentService;

@RestController
@RequestMapping("/loanAssistLite/kyc")
public class KYCDocumentController {

    @Autowired
    private KYCDocumentService kycService;

    // ✅ UPLOAD KYC DOCUMENT
    @PostMapping("/upload")
    @AuditableAction(action = "KYC_DOCUMENT_UPLOADED", resource = "KYC_DOCUMENT")
    public ResponseEntity<KYCDocumentDTO> uploadDocument(
            @RequestParam Long applicantId,
            @RequestParam DocType docType,
            @RequestParam MultipartFile file) {

        KYCDocumentDTO dto = new KYCDocumentDTO();
        dto.setApplicantId(applicantId);
        dto.setDocType(KYCDocumentDTO.DocType.valueOf(docType.name()));

        KYCDocumentDTO saved = kycService.uploadDocument(dto, file);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    // ✅ FETCH DOCUMENT BY DOC ID
    @GetMapping("/{docId}")
    public ResponseEntity<KYCDocumentDTO> getByDocId(@PathVariable Long docId) {
        KYCDocumentDTO document = kycService.fetchByDocId(docId);
        return ResponseEntity.ok(document);
    }

    // ✅ FETCH ALL DOCUMENTS
    @GetMapping("/all")
    public ResponseEntity<List<KYCDocumentDTO>> getAllDocuments() {
        List<KYCDocumentDTO> documents = kycService.fetchAllDocuments();
        return ResponseEntity.ok(documents);
    }

    // ✅ FETCH DOCUMENTS BY APPLICANT ID
    @GetMapping("/applicant/{applicantId}")
    public ResponseEntity<List<KYCDocumentDTO>> getByApplicantId(
            @PathVariable Long applicantId) {
        List<KYCDocumentDTO> documents = kycService.fetchByApplicantId(applicantId);
        return ResponseEntity.ok(documents);
    }

    // ✅ FETCH DOCUMENTS BY APPLICANT ID & DOC TYPE
    @GetMapping("/applicant/{applicantId}/type/{docType}")
    public ResponseEntity<List<KYCDocumentDTO>> getByApplicantIdAndDocType(
            @PathVariable Long applicantId,
            @PathVariable DocType docType) {
        List<KYCDocumentDTO> documents =
                kycService.fetchByApplicantIdAndDocType(applicantId, docType);
        return ResponseEntity.ok(documents);
    }

    // ✅ FETCH DOCUMENTS BY STATUS
    @GetMapping("/status/{status}")
    public ResponseEntity<List<KYCDocumentDTO>> getByStatus(
            @PathVariable String status) {
        List<KYCDocumentDTO> documents = kycService.fetchByStatus(status);
        return ResponseEntity.ok(documents);
    }

    // ✅ VERIFY DOCUMENT
    @PutMapping("/{docId}/verify")
    @AuditableAction(action = "KYC_DOCUMENT_VERIFIED", resource = "KYC_DOCUMENT")
    public ResponseEntity<KYCDocumentDTO> verifyDocument(
            @PathVariable Long docId,
            @RequestParam Long verifiedBy) {
        KYCDocumentDTO verified =
                kycService.verifyDocument(docId, verifiedBy);
        return ResponseEntity.ok(verified);
    }

    // ✅ REJECT DOCUMENT
    @PutMapping("/{docId}/reject")
    @AuditableAction(action = "KYC_DOCUMENT_REJECTED", resource = "KYC_DOCUMENT")
    public ResponseEntity<KYCDocumentDTO> rejectDocument(
            @PathVariable Long docId,
            @RequestParam Long verifiedBy,
            @RequestParam String reason) {

        KYCDocumentDTO rejected =
                kycService.rejectDocument(docId, verifiedBy, reason);
        return ResponseEntity.ok(rejected);
    }

    // ✅ DELETE DOCUMENT
    @DeleteMapping("/{docId}")
    @AuditableAction(action = "KYC_DOCUMENT_DELETED", resource = "KYC_DOCUMENT")
    public ResponseEntity<String> deleteDocument(
            @PathVariable Long docId) {

        String message = kycService.deleteByDocumentId(docId);
        return ResponseEntity.ok(message);
    }
}
