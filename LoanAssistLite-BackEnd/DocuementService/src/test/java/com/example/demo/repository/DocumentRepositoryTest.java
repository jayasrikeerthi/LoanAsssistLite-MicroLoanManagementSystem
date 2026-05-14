package com.example.demo.repository;

import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import com.example.demo.entity.Document;

@SpringBootTest
@ActiveProfiles("test")
public class DocumentRepositoryTest {

    @Autowired
    private DocumentRepository documentRepository;

    private Document sampleDocument;

    @BeforeEach
    public void setUp() {
        sampleDocument = new Document();
        sampleDocument.setOwnerType(Document.OwnerType.Applicant);
        sampleDocument.setOwnerId(100L);
        sampleDocument.setDocType("ID_PROOF");
        sampleDocument.setFileURI("s3://bucket/doc1.pdf");
        sampleDocument.setHash("abc123hash");
        sampleDocument.setUploadedBy("LakshmiNarayanan");
        sampleDocument.setUploadedAt(LocalDateTime.now());
        sampleDocument.setStatus("PENDING");
    }

    @Test
    public void testSaveDocument() {
        Document saved = documentRepository.save(sampleDocument);

        assertNotNull(saved.getDocumentId());
        assertEquals("ID_PROOF", saved.getDocType());
        assertEquals("s3://bucket/doc1.pdf", saved.getFileURI());
        assertEquals("PENDING", saved.getStatus());
    }

    @Test
    public void testFindDocumentById() {
        Document saved = documentRepository.save(sampleDocument);
        Optional<Document> found = documentRepository.findById(saved.getDocumentId());

        assertTrue(found.isPresent());
        assertEquals(saved.getDocumentId(), found.get().getDocumentId());
        assertEquals("ID_PROOF", found.get().getDocType());
    }

    @Test
    public void testFindDocumentByIdNotFound() {
        Optional<Document> found = documentRepository.findById(999L);

        assertFalse(found.isPresent());
    }

    @Test
    public void testFindAllDocuments() {
        Document doc1 = new Document();
        doc1.setOwnerType(Document.OwnerType.Applicant);
        doc1.setOwnerId(100L);
        doc1.setDocType("ID_PROOF");
        doc1.setFileURI("s3://bucket/doc1.pdf");
        doc1.setHash("abc123hash");
        doc1.setUploadedBy("LakshmiNarayanan");
        doc1.setUploadedAt(LocalDateTime.now());
        doc1.setStatus("PENDING");

        Document doc2 = new Document();
        doc2.setOwnerType(Document.OwnerType.Loan);
        doc2.setOwnerId(200L);
        doc2.setDocType("FINANCIAL");
        doc2.setFileURI("s3://bucket/doc2.pdf");
        doc2.setHash("def456hash");
        doc2.setUploadedBy("LakshmiNarayanan");
        doc2.setUploadedAt(LocalDateTime.now());
        doc2.setStatus("VERIFIED");

        documentRepository.save(doc1);
        documentRepository.save(doc2);

        List<Document> all = documentRepository.findAll();

        assertNotNull(all);
        assertTrue(all.size() >= 2);
    }

    @Test
    public void testUpdateDocument() {
        Document saved = documentRepository.save(sampleDocument);
        saved.setStatus("VERIFIED");
        saved.setVerifiedBy(20L);
        saved.setVerifiedAt(LocalDateTime.now());

        Document updated = documentRepository.save(saved);

        assertEquals("VERIFIED", updated.getStatus());
        assertEquals(20L, updated.getVerifiedBy());
        assertNotNull(updated.getVerifiedAt());
    }

    @Test
    public void testDeleteDocument() {
        Document saved = documentRepository.save(sampleDocument);
        Long documentId = saved.getDocumentId();

        documentRepository.deleteById(documentId);
        Optional<Document> found = documentRepository.findById(documentId);

        assertFalse(found.isPresent());
    }

    @Test
    public void testExistsById() {
        Document saved = documentRepository.save(sampleDocument);

        assertTrue(documentRepository.existsById(saved.getDocumentId()));
        assertFalse(documentRepository.existsById(999L));
    }

    @Test
    public void testSaveMultipleDocuments() {
        Document doc1 = new Document();
        doc1.setOwnerType(Document.OwnerType.Applicant);
        doc1.setOwnerId(100L);
        doc1.setDocType("ID_PROOF");
        doc1.setFileURI("s3://bucket/doc1.pdf");
        doc1.setHash("abc123hash");
        doc1.setUploadedBy("LakshmiNarayanan");
        doc1.setUploadedAt(LocalDateTime.now());
        doc1.setStatus("PENDING");

        Document doc2 = new Document();
        doc2.setOwnerType(Document.OwnerType.Loan);
        doc2.setOwnerId(200L);
        doc2.setDocType("FINANCIAL");
        doc2.setFileURI("s3://bucket/doc2.pdf");
        doc2.setHash("def456hash");
        doc2.setUploadedBy("LakshmiNarayanan");
        doc2.setUploadedAt(LocalDateTime.now());
        doc2.setStatus("VERIFIED");

        Document saved1 = documentRepository.save(doc1);
        Document saved2 = documentRepository.save(doc2);

        assertNotNull(saved1.getDocumentId());
        assertNotNull(saved2.getDocumentId());
        assertNotEquals(saved1.getDocumentId(), saved2.getDocumentId());
    }

    @Test
    public void testDocumentWithDifferentOwnerTypes() {
        Document applicantDoc = new Document();
        applicantDoc.setOwnerType(Document.OwnerType.Applicant);
        applicantDoc.setOwnerId(100L);
        applicantDoc.setDocType("ID_PROOF");
        applicantDoc.setFileURI("s3://bucket/applicant.pdf");
        applicantDoc.setUploadedBy("LakshmiNarayanan");
        applicantDoc.setUploadedAt(LocalDateTime.now());

        Document loanDoc = new Document();
        loanDoc.setOwnerType(Document.OwnerType.Loan);
        loanDoc.setOwnerId(200L);
        loanDoc.setDocType("LOAN_AGREEMENT");
        loanDoc.setFileURI("s3://bucket/loan.pdf");
        loanDoc.setUploadedBy("LakshmiNarayanan");
        loanDoc.setUploadedAt(LocalDateTime.now());

        Document savedApplicant = documentRepository.save(applicantDoc);
        Document savedLoan = documentRepository.save(loanDoc);

        assertEquals(Document.OwnerType.Applicant, savedApplicant.getOwnerType());
        assertEquals(Document.OwnerType.Loan, savedLoan.getOwnerType());
    }

    @Test
    public void testCountDocuments() {
        documentRepository.save(sampleDocument);
        
        long count = documentRepository.count();
        
        assertTrue(count >= 1);
    }
}

