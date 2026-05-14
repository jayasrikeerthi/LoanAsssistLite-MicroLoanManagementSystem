package com.example.demo.controllerTest;

import com.example.demo.controller.KYCDocumentController;
import com.example.demo.dto.KYCDocumentDTO;
import com.example.demo.service.KYCDocumentService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class KYCDocumentControllerTest {

    @Mock
    private KYCDocumentService kycService;

    @InjectMocks
    private KYCDocumentController controller;

    private MockMvc mockMvc;
    private KYCDocumentDTO dto;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();

        dto = new KYCDocumentDTO();
        dto.setDocId(5L);
        dto.setApplicantId(1L);
        dto.setDocType(KYCDocumentDTO.DocType.ID);
        dto.setStatus("UPLOADED");
    }

    @Test
    void uploadDocument_returnsCreated() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "id-proof.pdf",
                MediaType.APPLICATION_PDF_VALUE,
                "dummy".getBytes()
        );

        when(kycService.uploadDocument(any(KYCDocumentDTO.class), any()))
                .thenReturn(dto);

        mockMvc.perform(multipart("/loanAssistLite/kyc/upload")
                        .file(file)
                        .param("applicantId", "1")
                        .param("docType", "ID"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.docId").value(5));
    }

    @Test
    void getAllDocuments_returnsList() throws Exception {
        when(kycService.fetchAllDocuments()).thenReturn(List.of(dto));

        mockMvc.perform(get("/loanAssistLite/kyc/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("UPLOADED"));
    }

    @Test
    void getByStatus_returnsEmpty() throws Exception {
        when(kycService.fetchByStatus("VERIFIED"))
                .thenReturn(Collections.emptyList());

        mockMvc.perform(get("/loanAssistLite/kyc/status/VERIFIED"))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    void verifyDocument_returnsUpdatedDoc() throws Exception {
        dto.setStatus("VERIFIED");
        when(kycService.verifyDocument(5L, 100L)).thenReturn(dto);

        mockMvc.perform(put("/loanAssistLite/kyc/5/verify")
                        .param("verifiedBy", "100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("VERIFIED"));
    }

    @Test
    void deleteDocument_returnsMessage() throws Exception {
        when(kycService.deleteByDocumentId(5L))
                .thenReturn("Deleted successfully");

        mockMvc.perform(delete("/loanAssistLite/kyc/5"))
                .andExpect(status().isOk())
                .andExpect(content().string("Deleted successfully"));
    }
}
