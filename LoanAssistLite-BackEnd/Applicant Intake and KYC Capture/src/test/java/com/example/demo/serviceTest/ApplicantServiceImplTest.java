package com.example.demo.serviceTest;

import com.example.demo.dto.ApplicantDTO;
import com.example.demo.entity.Applicant;
import com.example.demo.entity.KYCDocument;
import com.example.demo.entity.KYCDocument.DocType;
import com.example.demo.exception.ApplicantNotFoundException;
import com.example.demo.exception.InvalidApplicantException;
import com.example.demo.repository.ApplicantRepository;
import com.example.demo.repository.KYCDocumentRepository;
import com.example.demo.serviceImpl.ApplicantServiceImpl;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicantServiceImplTest {

    @Mock
    private ApplicantRepository repository;

    @InjectMocks
    private ApplicantServiceImpl service;
    
    @Mock // <--- Add this!
    private KYCDocumentRepository kycDocumentRepository;

    private ApplicantDTO dto;
    private Applicant entity;

    @BeforeEach
    void setUp() {
        dto = new ApplicantDTO();
        dto.setApplicantId(1L);
        dto.setName("Ravi");
        dto.setDob(LocalDate.of(1990, 1, 1));
        dto.setNationalId("NID-101");
        dto.setAddress("Chennai");
        dto.setContactInfo("9000000001");
        dto.setKycStatus("PENDING");

        entity = new Applicant();
        entity.setApplicantId(1L);
        entity.setName(dto.getName());
        entity.setDob(dto.getDob());
        entity.setNationalId(dto.getNationalId());
        entity.setAddress(dto.getAddress());
        entity.setContactInfo(dto.getContactInfo());
        entity.setKycStatus(dto.getKycStatus());
    }

    @Test
    void addNewApplicant_validInput_returnsSavedDto() {
        when(repository.save(any(Applicant.class)))
                .thenAnswer(i -> i.getArgument(0));

        ApplicantDTO result = service.addNewApplicant(dto);

        assertEquals("Ravi", result.getName());
        verify(repository, times(1)).save(any(Applicant.class));
    }

    @Test
    void addNewApplicant_missingName_throwsException() {
        dto.setName(null);

        assertThrows(InvalidApplicantException.class,
                () -> service.addNewApplicant(dto));

        verify(repository, never()).save(any());
    }

    @Test
    void fetchByApplicantId_notFound_throwsException() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ApplicantNotFoundException.class,
                () -> service.fetchByApplicantId(99L));
    }

    @Test
    void verifyKycDocuments_completeData_setsVerified() {
        // 1. Mock the Applicant retrieval
        when(repository.findById(1L)).thenReturn(Optional.of(entity));
        
        // 2. Prepare the list of "VERIFIED" documents required by the logic
        List<KYCDocument> mockDocs = new ArrayList<>();
        
        KYCDocument doc1 = new KYCDocument();
        doc1.setDocType(DocType.ID);
        doc1.setStatus("VERIFIED");
        
        KYCDocument doc2 = new KYCDocument();
        doc2.setDocType(DocType.ADDRESS);
        doc2.setStatus("VERIFIED");
        
        KYCDocument doc3 = new KYCDocument();
        doc3.setDocType(DocType.INCOME);
        doc3.setStatus("VERIFIED");
        
        mockDocs.add(doc1);
        mockDocs.add(doc2);
        mockDocs.add(doc3);

        // 3. Mock the document repository to return these documents
        when(kycDocumentRepository.findByApplicantId_ApplicantId(1L)).thenReturn(mockDocs);
        
        when(repository.save(any(Applicant.class))).thenAnswer(i -> i.getArgument(0));

        boolean result = service.verifyKycDocuments(1L);

        assertTrue(result, "KYC should be valid when all 3 documents are VERIFIED");
        assertEquals("VERIFIED", entity.getKycStatus());

        verify(repository).save(argThat(
                applicant -> "VERIFIED".equals(applicant.getKycStatus())));
    }
}
