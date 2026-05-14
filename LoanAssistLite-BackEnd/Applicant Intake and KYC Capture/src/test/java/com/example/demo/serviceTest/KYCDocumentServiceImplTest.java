package com.example.demo.serviceTest;

import com.example.demo.dto.KYCDocumentDTO;
import com.example.demo.entity.Applicant;
import com.example.demo.entity.KYCDocument;
import com.example.demo.exception.InvalidKYCDocumentException;
import com.example.demo.repository.ApplicantRepository;
import com.example.demo.repository.KYCDocumentRepository;
import com.example.demo.serviceImpl.KYCDocumentServiceImpl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
@ExtendWith(MockitoExtension.class)
class KYCDocumentServiceImplTest {

    @Mock
    private KYCDocumentRepository kycDocumentRepository;

    @Mock
    private ApplicantRepository applicantRepository;

    @InjectMocks
    private KYCDocumentServiceImpl service;

    private Applicant applicant;
    private KYCDocument docEntity;
    private KYCDocumentDTO dto;
    private MultipartFile file;

    @BeforeEach
    void setUp() {
        applicant = new Applicant();
        applicant.setApplicantId(1L);

        docEntity = new KYCDocument();
        docEntity.setDocId(7L);
        docEntity.setApplicantId(applicant);
        docEntity.setDocType(KYCDocument.DocType.ID);
        docEntity.setFileURI("uploads/KYCDocuments/7_id.pdf");

        dto = new KYCDocumentDTO();
        dto.setApplicantId(1L);
        dto.setDocType(KYCDocumentDTO.DocType.ID);

        file = new MockMultipartFile("file", "test.pdf", "application/pdf", "content".getBytes());
    }

    @Test
    void uploadDocument_validInput_returnsSavedDto() {
        when(applicantRepository.findById(1L)).thenReturn(Optional.of(applicant));
        when(kycDocumentRepository.save(any(KYCDocument.class))).thenAnswer(invocation -> {
            KYCDocument doc = invocation.getArgument(0);
            if (doc.getDocId() == null) doc.setDocId(7L);
            return doc;
        });

        KYCDocumentDTO result = service.uploadDocument(dto, file);
        assertEquals(7L, result.getDocId());
        assertEquals("UPLOADED", result.getStatus());
    }

    @Test
    void rejectDocument_blankReason_throwsException() {

        assertThrows(InvalidKYCDocumentException.class,
                () -> service.rejectDocument(7L, 100L, "   "));
    }

    @Test
    void rejectDocument_validInput_returnsRejectedDto() {
        // Arrange
        when(kycDocumentRepository.findById(7L)).thenReturn(Optional.of(docEntity));
        when(kycDocumentRepository.save(any(KYCDocument.class))).thenReturn(docEntity);

        // Act
        KYCDocumentDTO result = service.rejectDocument(7L, 100L, "Illegible file");

        // Assert
        assertEquals("REJECTED", result.getStatus());
        assertEquals(100L, result.getVerifiedBy());
        assertTrue(result.getFileURI().contains("Illegible file"));
    }
}