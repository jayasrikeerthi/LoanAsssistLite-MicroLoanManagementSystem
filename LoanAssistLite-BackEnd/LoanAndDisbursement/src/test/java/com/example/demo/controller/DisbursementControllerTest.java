package com.example.demo.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.example.demo.DTO.DisbursementDTO;
import com.example.demo.service.DisbursementService;
import com.fasterxml.jackson.databind.ObjectMapper;

@WebMvcTest(DisbursementController.class)
class DisbursementControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private DisbursementService disbursementService;

    private static DisbursementDTO buildDto() {
        DisbursementDTO dto = new DisbursementDTO();
        dto.setDisbursementId(1L);
        dto.setLoanId(1L);
        dto.setAmount(BigDecimal.valueOf(1500));
        dto.setDisbursedBy("user");
        dto.setMethod("UPI");
        dto.setReference("ref-123");
        dto.setDisbursedAt(LocalDateTime.now());
        return dto;
    }

    @Test
    void createDisbursement_ShouldReturnCreated() throws Exception {

        when(disbursementService.createDisbursement(any()))
                .thenReturn(buildDto());

        mockMvc.perform(post("/LoanAssistLite/disbursements/new")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(buildDto())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message")
                        .value("Disbursement created successfully"));
    }

    @Test
    void updateDisbursement_ShouldReturnOk() throws Exception {

        when(disbursementService.updateDisbursement(eq(1L), any()))
                .thenReturn(buildDto());

        mockMvc.perform(put("/LoanAssistLite/disbursements/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(buildDto())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.disbursementId").value(1));
    }

    @Test
    void deleteDisbursement_ShouldReturnOk() throws Exception {

        mockMvc.perform(delete("/LoanAssistLite/disbursements/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Disbursement deleted successfully with ID: 1"));
    }
}