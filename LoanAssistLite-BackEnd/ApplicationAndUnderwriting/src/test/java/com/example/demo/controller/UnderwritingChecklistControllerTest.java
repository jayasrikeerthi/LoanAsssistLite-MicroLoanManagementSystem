package com.example.demo.controller;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.client.RestTemplate;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import com.example.demo.dto.ApplicationUnderwritingResponseDTO;
import com.example.demo.dto.UnderwritingChecklistDTO;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.service.UnderwritingChecklistService;
import com.fasterxml.jackson.databind.ObjectMapper;

@WebMvcTest(controllers = UnderwritingChecklistController.class)
class UnderwritingChecklistControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private UnderwritingChecklistService service;

    private UnderwritingChecklistDTO checklistDTO;
    private ApplicationUnderwritingResponseDTO aggregatedDTO;

    @BeforeEach
    void setUp() {
        checklistDTO = new UnderwritingChecklistDTO();
        checklistDTO.setChecklistId(1L);
        checklistDTO.setApplicationId(10L);
        checklistDTO.setItem("Credit Score Check");
        checklistDTO.setStatus("APPROVED");
        checklistDTO.setReviewedAt(LocalDateTime.now());

        aggregatedDTO = new ApplicationUnderwritingResponseDTO();
        aggregatedDTO.setUnderwritingChecklist(List.of(checklistDTO));
        aggregatedDTO.setOverallStatus("APPROVED");
    }

    @Test
    void createChecklist_success() throws Exception {
        when(service.createChecklist(any())).thenReturn(checklistDTO);

        mockMvc.perform(post("/loanAssistLite/underwriting-checklists/createUnderWriting-Checklists")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(checklistDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("Underwriting checklist has been created successfully."));
    }

    @Test
    void fetchAllAggregated_success() throws Exception {
        when(service.getAllAggregatedUnderwriting()).thenReturn(List.of(aggregatedDTO));

        mockMvc.perform(get("/loanAssistLite/underwriting-checklists/fetchAllUnderWriting-Checklists"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].overallStatus").value("APPROVED"));
    }
}