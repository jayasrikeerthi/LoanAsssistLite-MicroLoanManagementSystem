package com.example.demo.serviceImpl;

import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import com.example.demo.dto.KYCDocumentDTO;
import com.example.demo.entity.Applicant;
import com.example.demo.entity.KYCDocument;
import com.example.demo.entity.KYCDocument.DocType;
import com.example.demo.exception.InvalidKYCDocumentException;
import com.example.demo.exception.KYCDocumentNotFoundException;
import com.example.demo.repository.ApplicantRepository;
import com.example.demo.repository.KYCDocumentRepository;
import com.example.demo.service.KYCDocumentService;

@Service
public class KYCDocumentServiceImpl implements KYCDocumentService {
    
    // Defines the directory where uploaded KYC files will be stored.
    private static final String UPLOAD_DIR = "uploads/KYCDocuments";

    @Autowired
    private KYCDocumentRepository kycDocumentRepository;

    @Autowired
    private ApplicantRepository applicantRepository;

    private KYCDocumentDTO convertToDTO(KYCDocument entity) {
        KYCDocumentDTO dto = new KYCDocumentDTO();
        dto.setDocId(entity.getDocId());
        dto.setApplicantId(entity.getApplicantId().getApplicantId());
        dto.setDocType(KYCDocumentDTO.DocType.valueOf(entity.getDocType().name()));
        dto.setFileURI(entity.getFileURI());
        dto.setUploadedAt(entity.getUploadedAt());
        dto.setVerifiedBy(entity.getVerifiedBy());
        dto.setVerifiedAt(entity.getVerifiedAt());
        dto.setStatus(entity.getStatus());
        return dto;
    }

    @Override
    public KYCDocumentDTO uploadDocument(KYCDocumentDTO dto, MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new InvalidKYCDocumentException("File is mandatory");
        }

        Applicant applicant = applicantRepository.findById(dto.getApplicantId())
                .orElseThrow(() ->
                        new InvalidKYCDocumentException("Applicant not found"));

        try {
            KYCDocument entity = new KYCDocument();
            entity.setApplicantId(applicant);
            entity.setDocType(DocType.valueOf(dto.getDocType().name()));
            entity.setUploadedAt(LocalDateTime.now());
            entity.setStatus("UPLOADED");

            KYCDocument saved = kycDocumentRepository.save(entity);

            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath); // Ensures upload directory exists
            }

            // Builds filename as <docId>_<originalFilename>.
            String fileName = saved.getDocId() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(fileName);

            // Copies file to disk.
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Updates entity with file path.
            saved.setFileURI(filePath.toString());
            return convertToDTO(kycDocumentRepository.save(saved));

        } catch (Exception e) {
            throw new InvalidKYCDocumentException("Failed to store KYC document: " + e.getMessage());
        }
    }

    @Override
    public KYCDocumentDTO fetchByDocId(Long docId) {
        return convertToDTO(
                kycDocumentRepository.findById(docId)
                        .orElseThrow(() -> new KYCDocumentNotFoundException("Document not found"))
        );
    }

    @Override
    public List<KYCDocumentDTO> fetchAllDocuments() {
        List<KYCDocumentDTO> list = new ArrayList<>();
        for (KYCDocument doc : kycDocumentRepository.findAll()) {
            list.add(convertToDTO(doc));
        }
        return list;
    }

    @Override
    public List<KYCDocumentDTO> fetchByApplicantId(Long applicantId) {
        List<KYCDocumentDTO> list = new ArrayList<>();
        for (KYCDocument doc :
                kycDocumentRepository.findByApplicantId_ApplicantId(applicantId)) {
            list.add(convertToDTO(doc));
        }
        return list;
    }

    @Override
    public List<KYCDocumentDTO> fetchByApplicantIdAndDocType(Long applicantId, DocType docType) {
        List<KYCDocumentDTO> list = new ArrayList<>();
        for (KYCDocument doc :
                kycDocumentRepository.findByApplicantId_ApplicantIdAndDocType(applicantId, docType)) {
            list.add(convertToDTO(doc));
        }
        return list;
    }

    @Override
    public List<KYCDocumentDTO> fetchByStatus(String status) {
        List<KYCDocumentDTO> list = new ArrayList<>();
        for (KYCDocument doc : kycDocumentRepository.findByStatus(status)) {
            list.add(convertToDTO(doc));
        }
        return list;
    }

    @Override
    public KYCDocumentDTO verifyDocument(Long docId, Long verifiedBy) {
        KYCDocument doc = kycDocumentRepository.findById(docId)
                .orElseThrow(() -> new KYCDocumentNotFoundException("Document not found"));
        doc.setStatus("VERIFIED");
        doc.setVerifiedBy(verifiedBy);
        doc.setVerifiedAt(LocalDateTime.now());
        return convertToDTO(kycDocumentRepository.save(doc));
    }

    @Override
    public KYCDocumentDTO rejectDocument(Long docId, Long verifiedBy, String reason) {

        if (reason == null || reason.isBlank()) {
            throw new InvalidKYCDocumentException("Rejection reason is mandatory");
        }

        KYCDocument doc = kycDocumentRepository.findById(docId)
                .orElseThrow(() -> new KYCDocumentNotFoundException("Document not found"));

        doc.setStatus("REJECTED");
        doc.setVerifiedBy(verifiedBy);
        doc.setVerifiedAt(LocalDateTime.now());
        doc.setFileURI(doc.getFileURI() + " | REASON: " + reason);

        return convertToDTO(kycDocumentRepository.save(doc));
    }

    @Override
    public String deleteByDocumentId(Long docId) {
        if (!kycDocumentRepository.existsById(docId)) {
            throw new KYCDocumentNotFoundException("Document not found");
        }
        kycDocumentRepository.deleteById(docId);
        return "Deleted successfully";
    }
}