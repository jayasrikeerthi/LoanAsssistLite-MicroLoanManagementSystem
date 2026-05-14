package com.example.demo.serviceimpl;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import com.example.demo.dto.DocumentDTO;
import com.example.demo.entity.Document;
import com.example.demo.repository.DocumentRepository;

@ExtendWith(MockitoExtension.class)
public class DocumentServiceImplTest {

    @Mock
    private DocumentRepository repository;

    @InjectMocks
    private DocumentServiceImpl documentService;

    private Document sampleDocument;
    private DocumentDTO sampleDTO;

    @BeforeEach
    public void setUp() {
        sampleDocument = new Document();
        sampleDocument.setDocumentId(1L);
        sampleDocument.setOwnerType(Document.OwnerType.Applicant);
        sampleDocument.setOwnerId(100L);
        sampleDocument.setDocType("ID_PROOF");
        sampleDocument.setFileURI("s3://bucket/doc1.pdf");
        sampleDocument.setHash("abc123hash");
        sampleDocument.setUploadedBy("LakshmiNarayanan");
        sampleDocument.setUploadedAt(LocalDateTime.now());
        sampleDocument.setStatus("PENDING");

        sampleDTO = new DocumentDTO();
        sampleDTO.setDocumentId(1L);
        sampleDTO.setOwnerType("Applicant");
        sampleDTO.setOwnerId(100L);
        sampleDTO.setDocType("ID_PROOF");
        sampleDTO.setFileURI("s3://bucket/doc1.pdf");
        sampleDTO.setHash("abc123hash");
        sampleDTO.setUploadedBy("LakshmiNarayanan");
        sampleDTO.setUploadedAt(LocalDateTime.now());
        sampleDTO.setStatus("PENDING");
    }

    @Test
    public void testUploadDocument() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "doc1.pdf",
                "application/pdf",
                "sample content".getBytes());

        when(repository.save(any(Document.class))).thenAnswer(invocation -> {
            Document doc = invocation.getArgument(0);
            if (doc.getDocumentId() == null) {
                doc.setDocumentId(1L);
            }
            return doc;
        });

        DocumentDTO result = documentService.uploadDocument(sampleDTO, file);

        assertNotNull(result);
        assertEquals(1L, result.getDocumentId());
        assertEquals("Applicant", result.getOwnerType());
        assertEquals("ID_PROOF", result.getDocType());
        assertEquals("UPLOADED", result.getStatus());
        assertNotNull(result.getFileURI());
        assertTrue(result.getFileURI().contains("1_doc1.pdf"));
        verify(repository, times(2)).save(any(Document.class));
    }

    @Test
    public void testFetchByDocumentId() {
        when(repository.findById(1L)).thenReturn(Optional.of(sampleDocument));

        DocumentDTO result = documentService.fetchByDocumentId(1L);

        assertNotNull(result);
        assertEquals(1L, result.getDocumentId());
        assertEquals("Applicant", result.getOwnerType());
        verify(repository, times(1)).findById(1L);
    }

    @Test
    public void testFetchByDocumentIdNotFound() {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> {
            documentService.fetchByDocumentId(999L);
        });

        verify(repository, times(1)).findById(999L);
    }

    @Test
    public void testFetchAllDocuments() {
        Document doc2 = new Document();
        doc2.setDocumentId(2L);
        doc2.setOwnerType(Document.OwnerType.Loan);
        doc2.setOwnerId(200L);
        doc2.setDocType("FINANCIAL");
        doc2.setFileURI("s3://bucket/doc2.pdf");
        doc2.setHash("def456hash");
        doc2.setUploadedBy("LakshmiNarayanan");
        doc2.setStatus("VERIFIED");

        List<Document> documents = Arrays.asList(sampleDocument, doc2);
        when(repository.findAll()).thenReturn(documents);

        List<DocumentDTO> result = documentService.fetchAllDocuments();

        assertNotNull(result);
        assertEquals(2, result.size());
        assertEquals("Applicant", result.get(0).getOwnerType());
        assertEquals("Loan", result.get(1).getOwnerType());
        verify(repository, times(1)).findAll();
    }

    @Test
    public void testFetchAllDocumentsEmpty() {
        when(repository.findAll()).thenReturn(Arrays.asList());

        List<DocumentDTO> result = documentService.fetchAllDocuments();

        assertNotNull(result);
        assertEquals(0, result.size());
        verify(repository, times(1)).findAll();
    }

    @Test
    public void testFetchAll() {
        List<Document> documents = Arrays.asList(sampleDocument);
        when(repository.findAll()).thenReturn(documents);

        List<DocumentDTO> result = documentService.fetchAll();

        assertNotNull(result);
        assertEquals(1, result.size());
        verify(repository, times(1)).findAll();
    }

    @Test
    public void testUpdateStatus() {
        Document updatedDocument = new Document();
        updatedDocument.setDocumentId(1L);
        updatedDocument.setOwnerType(Document.OwnerType.Applicant);
        updatedDocument.setOwnerId(100L);
        updatedDocument.setDocType("ID_PROOF");
        updatedDocument.setFileURI("s3://bucket/doc1.pdf");
        updatedDocument.setHash("abc123hash");
        updatedDocument.setUploadedBy("LakshmiNarayanan");
        updatedDocument.setUploadedAt(LocalDateTime.now());
        updatedDocument.setVerifiedBy(20L);
        updatedDocument.setVerifiedAt(LocalDateTime.now());
        updatedDocument.setStatus("VERIFIED");

        when(repository.findById(1L)).thenReturn(Optional.of(sampleDocument));
        when(repository.save(any(Document.class))).thenReturn(updatedDocument);

        DocumentDTO result = documentService.updateStatus(1L, "VERIFIED");

        assertNotNull(result);
        assertEquals("VERIFIED", result.getStatus());
        verify(repository, times(1)).findById(1L);
        verify(repository, times(1)).save(any(Document.class));
    }

    @Test
    public void testUpdateVerifiedBy() {
        Document updatedDocument = new Document();
        updatedDocument.setDocumentId(1L);
        updatedDocument.setOwnerType(Document.OwnerType.Applicant);
        updatedDocument.setOwnerId(100L);
        updatedDocument.setDocType("ID_PROOF");
        updatedDocument.setFileURI("s3://bucket/doc1.pdf");
        updatedDocument.setHash("abc123hash");
        updatedDocument.setUploadedBy("LakshmiNarayanan");
        updatedDocument.setVerifiedBy(20L);
        updatedDocument.setVerifiedAt(LocalDateTime.now());
        updatedDocument.setStatus("VERIFIED");

        when(repository.findById(1L)).thenReturn(Optional.of(sampleDocument));
        when(repository.save(any(Document.class))).thenReturn(updatedDocument);

        DocumentDTO result = documentService.updateVerifiedBy(1L, 20L);

        assertNotNull(result);
        assertEquals(20L, result.getVerifiedBy());
        assertEquals("VERIFIED", result.getStatus());
        assertNotNull(result.getVerifiedAt());
        verify(repository, times(1)).findById(1L);
        verify(repository, times(1)).save(any(Document.class));
    }

    @Test
    public void testUpdateStatusNotFound() {
        when(repository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> {
            documentService.updateStatus(999L, "VERIFIED");
        });

        verify(repository, times(1)).findById(999L);
        verify(repository, never()).save(any(Document.class));
    }

    @Test
    public void testDeleteByDocumentId() {
        when(repository.existsById(1L)).thenReturn(true);
        doNothing().when(repository).deleteById(1L);

        documentService.deleteByDocumentId(1L);

        verify(repository, times(1)).existsById(1L);
        verify(repository, times(1)).deleteById(1L);
    }

    @Test
    public void testDeleteByDocumentIdNotFound() {
        when(repository.existsById(999L)).thenReturn(false);

        assertThrows(RuntimeException.class, () -> {
            documentService.deleteByDocumentId(999L);
        });

        verify(repository, times(1)).existsById(999L);
        verify(repository, never()).deleteById(anyLong());
    }

    @Test
    public void testDeleteDocument() {
        when(repository.existsById(1L)).thenReturn(true);
        doNothing().when(repository).deleteById(1L);

        documentService.deleteDocument(1L);

        verify(repository, times(1)).existsById(1L);
        verify(repository, times(1)).deleteById(1L);
    }

}
