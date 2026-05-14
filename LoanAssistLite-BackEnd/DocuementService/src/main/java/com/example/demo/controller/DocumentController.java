package com.example.demo.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.example.demo.dto.DocumentDTO;
import com.example.demo.service.DocumentService;

@RestController
@RequestMapping("/loanAssistLite/document")
public class DocumentController {

    private final DocumentService docService;

    public DocumentController(DocumentService docService) {
        this.docService = docService;
    }

    // POST /loanAssistLite/document/upload
    @PostMapping("/upload")
    public ResponseEntity<DocumentDTO> uploadDocument(
            @RequestParam Long ownerId,
            @RequestParam String ownerType,
            @RequestParam String docType,
            @RequestParam String uploadedBy,
            @RequestParam MultipartFile file) {

        DocumentDTO dto = new DocumentDTO();
        dto.setOwnerId(ownerId);
        dto.setOwnerType(ownerType);
        dto.setDocType(docType);
        dto.setUploadedBy(uploadedBy);

    DocumentDTO saved = docService.uploadDocument(dto, file);
    return new ResponseEntity<>(saved, HttpStatus.CREATED);
}

 // ✅ FETCH ALL (✅ MISSING EARLIER)
     @GetMapping("/fetchAll")
     public ResponseEntity<List<DocumentDTO>> fetchAllDocuments() {
         return ResponseEntity.ok(docService.fetchAll());
     }


    // GET /loanAssistLite/document/fetchDocumentById/{id}
    @GetMapping("/fetchDocumentById/{id}")
    public ResponseEntity<DocumentDTO> getById(@PathVariable("id") Long id) {
        DocumentDTO document = docService.fetchByDocumentId(id);
        return (document == null) ? ResponseEntity.notFound().build() : ResponseEntity.ok(document);
    }

    // DELETE /loanAssistLite/document/deleteDocument/{id}
    @DeleteMapping("/deleteDocument/{id}")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        docService.deleteByDocumentId(id);
        return ResponseEntity.noContent().build();
    }

    // PATCH /loanAssistLite/document/updateDocumentStatus/{id}?status=VERIFIED
    @PatchMapping("/updateDocumentStatus/{id}")
    public ResponseEntity<DocumentDTO> updateStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        DocumentDTO updated = docService.updateStatus(id, status);
        if (updated == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(updated);
    }

    // PATCH /loanAssistLite/document/updateVerifiedBy/{id}?verifiedBy=20
    @PatchMapping("/updateVerifiedBy/{id}")
    public ResponseEntity<DocumentDTO> updateVerifiedBy(
            @PathVariable Long id,
            @RequestParam Long verifiedBy) {

        DocumentDTO updated = docService.updateVerifiedBy(id, verifiedBy);
        if (updated == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(updated);
    }
}


