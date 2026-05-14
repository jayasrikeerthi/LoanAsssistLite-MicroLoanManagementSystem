package com.example.demo.controller;

import com.example.demo.dto.PaymentDto;
import com.example.demo.service.PaymentService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(PaymentController.class)
class PaymentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PaymentService service;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testRecordPayment() throws Exception {
        PaymentDto dto = new PaymentDto();
        dto.setPaymentID(1L);
        dto.setLoanID(1L);
        dto.setAmount(BigDecimal.valueOf(1000.00));
        dto.setPaidAt(java.time.LocalDateTime.now());
        dto.setStatus("Completed");

        when(service.recordPayment(any(PaymentDto.class))).thenReturn(dto);

        mockMvc.perform(post("/api/payments")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.paymentID").value(1L));
    }

    @Test
    void testGetPaymentById() throws Exception {
        PaymentDto dto = new PaymentDto();
        dto.setPaymentID(1L);
        dto.setLoanID(1L);
        dto.setAmount(BigDecimal.valueOf(1000.00));
        dto.setPaidAt(java.time.LocalDateTime.now());
        dto.setStatus("Completed");

        when(service.getPaymentById(1L)).thenReturn(dto);

        mockMvc.perform(get("/api/payments/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paymentID").value(1L));
    }

    @Test
    void testGetPaymentsByLoanId() throws Exception {
        PaymentDto dto = new PaymentDto();
        dto.setPaymentID(1L);
        dto.setLoanID(1L);
        dto.setAmount(BigDecimal.valueOf(1000.00));
        dto.setPaidAt(java.time.LocalDateTime.now());
        dto.setStatus("Completed");

        List<PaymentDto> list = Arrays.asList(dto);
        when(service.getPaymentsByLoanId(1L)).thenReturn(list);

        mockMvc.perform(get("/api/payments/loan/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].paymentID").value(1L));
    }

    @Test
    void testGetAllPayments() throws Exception {
        PaymentDto dto = new PaymentDto();
        dto.setPaymentID(1L);
        dto.setLoanID(1L);
        dto.setAmount(BigDecimal.valueOf(1000.00));
        dto.setPaidAt(java.time.LocalDateTime.now());
        dto.setStatus("Completed");

        List<PaymentDto> list = Arrays.asList(dto);
        when(service.getAllPayments()).thenReturn(list);

        mockMvc.perform(get("/api/payments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].paymentID").value(1L));
    }
}