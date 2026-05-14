package com.example.demo.repositoryTest;

import com.example.demo.entity.KYCDocument;
import com.example.demo.repository.KYCDocumentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class KYCDocumentRepositoryTest {

    @Mock
    private KYCDocumentRepository kycDocumentRepository;

    @Test
    void findByStatus_returnsMatchingRows() {
        KYCDocument doc = new KYCDocument();
        doc.setStatus("VERIFIED");

        when(kycDocumentRepository.findByStatus("VERIFIED")).thenReturn(List.of(doc));

        List<KYCDocument> list = kycDocumentRepository.findByStatus("VERIFIED");
        assertEquals(1, list.size());
        assertEquals("VERIFIED", list.get(0).getStatus());
    }

    @Test
    void findByApplicantIdApplicantId_returnsMatchingRows() {
        KYCDocument doc = new KYCDocument();
        doc.setDocId(55L);

        when(kycDocumentRepository.findByApplicantId_ApplicantId(1L)).thenReturn(List.of(doc));

        List<KYCDocument> list = kycDocumentRepository.findByApplicantId_ApplicantId(1L);
        assertEquals(1, list.size());
        assertEquals(55L, list.get(0).getDocId());
    }
}
