package com.example.demo.serviceimpl;

import java.util.ArrayList;
import java.util.List;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.audit.AuditableAction;
import com.example.demo.dto.DocumentDTO;
import com.example.demo.entity.Document;
import com.example.demo.repository.DocumentRepository;
import com.example.demo.service.DocumentService;

@Service
public class DocumentServiceImpl implements DocumentService {

    @Autowired
    private DocumentRepository repository;

    private static final String UPLOAD_DIR = "uploads/Documents";

    // ✅ ENTITY → DTO
    private DocumentDTO convertToDTO(Document entity) 
    {
        DocumentDTO dto = new DocumentDTO();
        dto.setDocumentId(entity.getDocumentId());
        dto.setOwnerType(entity.getOwnerType().name());        
        dto.setOwnerId(entity.getOwnerId());
        dto.setDocType(entity.getDocType());
        dto.setFileURI(entity.getFileURI());
        dto.setHash(entity.getHash());
        dto.setUploadedBy(entity.getUploadedBy());
        dto.setUploadedAt(entity.getUploadedAt());
        dto.setVerifiedBy(entity.getVerifiedBy());
        dto.setVerifiedAt(entity.getVerifiedAt());
        dto.setStatus(entity.getStatus());
        return dto;
    }

    // ✅ DTO → ENTITY
    private Document convertToEntity(DocumentDTO dto) {
        Document entity = new Document();
        entity.setDocumentId(dto.getDocumentId());
        entity.setOwnerType( Document.OwnerType.valueOf(dto.getOwnerType()));
        entity.setOwnerId(dto.getOwnerId());
        entity.setDocType(dto.getDocType());
        entity.setFileURI(dto.getFileURI());
        entity.setHash(dto.getHash());
        entity.setUploadedBy(dto.getUploadedBy());
        entity.setUploadedAt(dto.getUploadedAt());
        entity.setVerifiedBy(dto.getVerifiedBy());
        entity.setVerifiedAt(dto.getVerifiedAt());
        entity.setStatus(dto.getStatus());
        return entity;
    }

    // ✅ UPLOAD DOCUMENT WITH FILE CONTENT
    @AuditableAction(action = "DOCUMENT_UPLOADED", resource = "DOCUMENT")
    @Override
    public DocumentDTO uploadDocument(DocumentDTO dto, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("File is mandatory");
        }

        Document entity = convertToEntity(dto);
        entity.setUploadedAt(LocalDateTime.now());
        entity.setStatus("UPLOADED");

        Document saved = repository.save(entity);

        try {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String fileName = saved.getDocumentId() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            saved.setFileURI(filePath.toAbsolutePath().toString());
            saved.setHash(calculateSHA256(filePath.toString()));
            saved = repository.save(saved);

            return convertToDTO(saved);
        } catch (Exception e) {
            throw new RuntimeException("Failed to store document file: " + e.getMessage(), e);
        }
    }

    // ✅ PREPEND DOCUMENT ID TO FILE NAME IN FILE URI
    private String appendDocumentIdToFileURI(String fileURI, Long documentId) {
        int lastSlashIndex = Math.max(fileURI.lastIndexOf('/'), fileURI.lastIndexOf('\\'));
        if (lastSlashIndex >= 0) {
            String directory = fileURI.substring(0, lastSlashIndex + 1);
            String fileName = fileURI.substring(lastSlashIndex + 1);
            return directory + documentId + "_" + fileName;
        }
        return documentId + "_" + fileURI;
    }

    // ✅ FETCH DOCUMENT BY ID
    @Override
    public DocumentDTO fetchByDocumentId(Long documentId) {
        Document document = repository.findById(documentId)
                .orElseThrow(() ->
                        new RuntimeException("Document not found with ID: " + documentId));

        return convertToDTO(document);
    }

    // ✅ FETCH ALL DOCUMENTS
    @Override
    public List<DocumentDTO> fetchAllDocuments() {
        List<Document> documents = repository.findAll();
        List<DocumentDTO> dtoList = new ArrayList<>();

        for (Document document : documents) {
            dtoList.add(convertToDTO(document));
        }
        return dtoList;
    }

    // ✅ Alias
    @Override
    public List<DocumentDTO> fetchAll() {
        return fetchAllDocuments();
    }

    // ✅ UPDATE STATUS
    @AuditableAction(action = "DOCUMENT_STATUS_UPDATED", resource = "DOCUMENT")
    @Override
    public DocumentDTO updateStatus(Long documentId, String status) {
        Document document = repository.findById(documentId)
                .orElseThrow(() ->
                        new RuntimeException("Document not found with ID: " + documentId));

        document.setStatus(status);
        Document updated = repository.save(document);
        return convertToDTO(updated);
    }

    // ✅ UPDATE VERIFIED BY AND VERIFIED AT
    @AuditableAction(action = "DOCUMENT_VERIFIED", resource = "DOCUMENT")
    @Override
    public DocumentDTO updateVerifiedBy(Long documentId, Long verifiedBy) {
        Document document = repository.findById(documentId)
                .orElseThrow(() ->
                        new RuntimeException("Document not found with ID: " + documentId));

        document.setVerifiedBy(verifiedBy);
        document.setVerifiedAt(LocalDateTime.now());
        document.setStatus("VERIFIED");

        Document updated = repository.save(document);
        return convertToDTO(updated);
    }

    // ✅ DELETE BY ID
    @AuditableAction(action = "DOCUMENT_DELETED", resource = "DOCUMENT")
    @Override
    public void deleteByDocumentId(Long documentId) {
        if (!repository.existsById(documentId)) {
            throw new RuntimeException("Document not found with ID: " + documentId);
        }
        repository.deleteById(documentId);
    }

    // ✅ Alias
    @Override
    public void deleteDocument(Long id) {
        deleteByDocumentId(id);
    }

    // ✅ AUTO-GENERATE SHA256 HASH FROM FILE
    private String calculateSHA256(String filePath) {
        try {
            byte[] fileBytes = Files.readAllBytes(Paths.get(filePath));
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashBytes = digest.digest(fileBytes);

            // Convert bytes to hex string
            StringBuilder hexString = new StringBuilder();
            for (byte b : hashBytes) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) {
                    hexString.append('0');
                }
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (java.nio.file.NoSuchFileException e) {
            // File doesn't exist at path — store path-based hash placeholder
            return "FILE_NOT_FOUND:" + filePath.hashCode();
        } catch (Exception e) {
            // Any other error — log and continue without blocking upload
            return "HASH_ERROR:" + filePath.hashCode();
        }
    }
}