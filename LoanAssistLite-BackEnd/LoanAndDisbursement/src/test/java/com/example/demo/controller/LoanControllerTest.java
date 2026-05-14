package com.example.demo.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.example.demo.DTO.ApplicationDTO;
import com.example.demo.DTO.LoanDTO;
import com.example.demo.DTO.ProductDTO;
import com.example.demo.DTO.LoanRequiredResponseDTO;
import com.example.demo.entities.enums.LoanStatus;
import com.example.demo.service.LoanService;
import com.fasterxml.jackson.databind.ObjectMapper;

@WebMvcTest(LoanController.class)
class LoanControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private LoanService loanService;

    private LoanDTO buildLoanDTO() {
        LoanDTO dto = new LoanDTO();
        dto.setLoanId(1L);
        dto.setApplicationID(100L);
        dto.setProductID(200L);
        dto.setPrincipal(BigDecimal.valueOf(10000));
        dto.setTermMonths(36);
        dto.setInterestRateAnnual(BigDecimal.valueOf(5.5));
        dto.setStartDate(LocalDate.now());
        dto.setMaturityDate(LocalDate.now().plusMonths(36));
        dto.setStatus(LoanStatus.PENDING);
        return dto;
    }

    private LoanRequiredResponseDTO buildResponse() {
        LoanRequiredResponseDTO response = new LoanRequiredResponseDTO();
        response.setLoan(buildLoanDTO());
        response.setApplication(new ApplicationDTO());
        response.setProduct(new ProductDTO());
        return response;
    }

    /* ============================
       CREATE LOAN (POST → only message)
       ============================ */
    @Test
    void createLoan_ShouldReturnCreated() throws Exception {

        when(loanService.createLoan(any()))
                .thenReturn(buildLoanDTO());

        mockMvc.perform(post("/loanAssistLite/loans/new")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(buildLoanDTO())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message")
                        .value("Loan created successfully"));
    }

    /* ============================
       FETCH BY ID
       ============================ */
    @Test
    void getLoanById_ShouldReturnOk() throws Exception {

        when(loanService.fetchLoanById(1L))
                .thenReturn(buildResponse());

        mockMvc.perform(get("/loanAssistLite/loans/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Loan fetched successfully"))
                .andExpect(jsonPath("$.data.loan.loanId").value(1));
    }

    /* ============================
       FETCH ALL
       ============================ */
    @Test
    void getAllLoans_ShouldReturnOk() throws Exception {

        when(loanService.fetchAllLoans())
                .thenReturn(List.of(buildResponse()));

        mockMvc.perform(get("/loanAssistLite/loans/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("All loans fetched successfully"))
                .andExpect(jsonPath("$.data[0].loan.loanId").value(1));
    }

    /* ============================
       FETCH BY APPLICATION ID
       ============================ */
    @Test
    void getLoansByApplicationId_ShouldReturnOk() throws Exception {

        when(loanService.fetchByApplicationId(100L))
                .thenReturn(List.of(buildResponse()));

        mockMvc.perform(get("/loanAssistLite/loans/application/100"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].loan.loanId").value(1));
    }

    /* ============================
       FETCH BY PRODUCT ID
       ============================ */
    @Test
    void getLoansByProductId_ShouldReturnOk() throws Exception {

        when(loanService.fetchByProductId(200L))
                .thenReturn(List.of(buildResponse()));

        mockMvc.perform(get("/loanAssistLite/loans/product/200"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].loan.loanId").value(1));
    }

    /* ============================
       UPDATE STATUS
       ============================ */
    @Test
    void updateLoanStatus_ShouldReturnOk() throws Exception {

        LoanDTO updated = buildLoanDTO();
        updated.setStatus(LoanStatus.COMPLETED);

        when(loanService.updateLoanStatus(eq(1L), eq("completed")))
                .thenReturn(updated);

        mockMvc.perform(put("/loanAssistLite/loans/1/status/completed"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Loan status updated successfully for ID: 1"))
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));
    }

    /* ============================
       DELETE LOAN
       ============================ */
    @Test
    void deleteLoan_ShouldReturnOk() throws Exception {

        when(loanService.deleteLoan(1L))
                .thenReturn("Loan deleted successfully with ID: 1");

        mockMvc.perform(delete("/loanAssistLite/loans/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message")
                        .value("Loan deleted successfully with ID: 1"));
    }
}
