package com.example.demo.controller;

import com.example.demo.dto.DelinquencyRecordDto;
import com.example.demo.service.DelinquencyRecordService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(DelinquencyRecordController.class)
class DelinquencyRecordControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private DelinquencyRecordService service;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testCreateDelinquencyRecord() throws Exception {
        DelinquencyRecordDto dto = new DelinquencyRecordDto();
        dto.setDelinquencyID(1L);
        dto.setLoanID(1L);
        dto.setDaysPastDue(30);
        dto.setStatus("Active");
        dto.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        when(service.createDelinquencyRecord(any(DelinquencyRecordDto.class))).thenReturn(dto);

        mockMvc.perform(post("/api/delinquency-records")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.delinquencyID").value(1L));
    }

    @Test
    void testGetDelinquencyRecordById() throws Exception {
        DelinquencyRecordDto dto = new DelinquencyRecordDto();
        dto.setDelinquencyID(1L);
        dto.setLoanID(1L);
        dto.setDaysPastDue(30);
        dto.setStatus("Active");
        dto.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        when(service.getDelinquencyRecordById(1L)).thenReturn(dto);

        mockMvc.perform(get("/api/delinquency-records/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.delinquencyID").value(1L));
    }

    @Test
    void testGetDelinquencyRecordsByLoanId() throws Exception {
        DelinquencyRecordDto dto = new DelinquencyRecordDto();
        dto.setDelinquencyID(1L);
        dto.setLoanID(1L);
        dto.setDaysPastDue(30);
        dto.setStatus("Active");
        dto.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        List<DelinquencyRecordDto> list = Arrays.asList(dto);
        when(service.getDelinquencyRecordsByLoanId(1L)).thenReturn(list);

        mockMvc.perform(get("/api/delinquency-records/loan/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].delinquencyID").value(1L));
    }

    @Test
    void testGetAllDelinquencyRecords() throws Exception {
        DelinquencyRecordDto dto = new DelinquencyRecordDto();
        dto.setDelinquencyID(1L);
        dto.setLoanID(1L);
        dto.setDaysPastDue(30);
        dto.setStatus("Active");
        dto.setCreatedAt(java.time.LocalDateTime.now().minusDays(30));

        List<DelinquencyRecordDto> list = Arrays.asList(dto);
        when(service.getAllDelinquencyRecords()).thenReturn(list);

        mockMvc.perform(get("/api/delinquency-records"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].delinquencyID").value(1L));
    }
}