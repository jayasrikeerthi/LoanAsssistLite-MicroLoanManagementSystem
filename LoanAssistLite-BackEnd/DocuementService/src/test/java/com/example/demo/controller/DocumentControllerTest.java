package com.example.demo.controller;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDateTime;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import com.example.demo.dto.DocumentDTO;
import com.example.demo.service.DocumentService;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public class DocumentControllerTest {

    private static final String BASE_URL = "/loanAssistLite/document";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DocumentService docService;

    private DocumentDTO sampleDTO;

    @BeforeEach
    public void setUp() {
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

        when(docService.uploadDocument(any(DocumentDTO.class), any())).thenReturn(sampleDTO);

        mockMvc.perform(multipart(BASE_URL + "/upload")
                .file(file)
                .param("ownerId", "100")
                .param("ownerType", "Applicant")
                .param("docType", "ID_PROOF")
                .param("uploadedBy", "LakshmiNarayanan")
                .contentType(MediaType.MULTIPART_FORM_DATA))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.documentId").value(1L))
                .andExpect(jsonPath("$.ownerType").value("Applicant"))
                .andExpect(jsonPath("$.status").value("PENDING"));

        verify(docService, times(1)).uploadDocument(any(DocumentDTO.class), any());
    }

    @Test
    public void testGetDocumentById() throws Exception {
        when(docService.fetchByDocumentId(1L)).thenReturn(sampleDTO);

        mockMvc.perform(get(BASE_URL + "/fetchDocumentById/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.documentId").value(1L))
                .andExpect(jsonPath("$.ownerType").value("Applicant"));

        verify(docService, times(1)).fetchByDocumentId(1L);
    }

    @Test
    public void testGetDocumentByIdNotFound() throws Exception {
        when(docService.fetchByDocumentId(999L)).thenReturn(null);

        mockMvc.perform(get(BASE_URL + "/fetchDocumentById/999")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());

        verify(docService, times(1)).fetchByDocumentId(999L);
    }

    @Test
    public void testDeleteDocument() throws Exception {
        doNothing().when(docService).deleteByDocumentId(1L);

        mockMvc.perform(delete(BASE_URL + "/deleteDocument/1")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNoContent());

        verify(docService, times(1)).deleteByDocumentId(1L);
    }

    @Test
    public void testUpdateDocumentStatus() throws Exception {
        DocumentDTO updatedDTO = new DocumentDTO();
        updatedDTO.setDocumentId(1L);
        updatedDTO.setOwnerType("Applicant");
        updatedDTO.setOwnerId(100L);
        updatedDTO.setDocType("ID_PROOF");
        updatedDTO.setFileURI("s3://bucket/doc1.pdf");
        updatedDTO.setHash("abc123hash");
        updatedDTO.setUploadedBy("LakshmiNarayanan");
        updatedDTO.setUploadedAt(LocalDateTime.now());
        updatedDTO.setStatus("VERIFIED");

        when(docService.updateStatus(1L, "VERIFIED")).thenReturn(updatedDTO);

        mockMvc.perform(patch(BASE_URL + "/updateDocumentStatus/1")
                .param("status", "VERIFIED")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.documentId").value(1L))
                .andExpect(jsonPath("$.status").value("VERIFIED"));

        verify(docService, times(1)).updateStatus(1L, "VERIFIED");
    }

    @Test
    public void testUpdateVerifiedBy() throws Exception {
        DocumentDTO updatedDTO = new DocumentDTO();
        updatedDTO.setDocumentId(1L);
        updatedDTO.setOwnerType("Applicant");
        updatedDTO.setOwnerId(100L);
        updatedDTO.setDocType("ID_PROOF");
        updatedDTO.setFileURI("s3://bucket/doc1.pdf");
        updatedDTO.setHash("abc123hash");
        updatedDTO.setUploadedBy("LakshmiNarayanan");
        updatedDTO.setVerifiedBy(20L);
        updatedDTO.setVerifiedAt(LocalDateTime.now());
        updatedDTO.setStatus("VERIFIED");

        when(docService.updateVerifiedBy(1L, 20L)).thenReturn(updatedDTO);

        mockMvc.perform(patch(BASE_URL + "/updateVerifiedBy/1")
                .param("verifiedBy", "20")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.documentId").value(1L))
                .andExpect(jsonPath("$.verifiedBy").value(20))
                .andExpect(jsonPath("$.status").value("VERIFIED"));

        verify(docService, times(1)).updateVerifiedBy(1L, 20L);
    }

    @Test
    public void testUpdateDocumentStatusNotFound() throws Exception {
        when(docService.updateStatus(999L, "VERIFIED")).thenReturn(null);

        mockMvc.perform(patch(BASE_URL + "/updateDocumentStatus/999")
                .param("status", "VERIFIED")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound());

        verify(docService, times(1)).updateStatus(999L, "VERIFIED");
    }

    @TestConfiguration
    static class TestConfig {
        @Bean
        @Primary
        public DocumentService documentService() {
            return Mockito.mock(DocumentService.class);
        }
    }
}
