package com.example.demo.controller;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDate;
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

import com.example.demo.dto.ApplicationDTO;
import com.example.demo.dto.ApplicationDecisionresponseDTO;
import com.example.demo.dto.ApplicationUnderwritingResponseDTO;
import com.example.demo.dto.DecisionDTO;
import com.example.demo.dto.UnderwritingChecklistDTO;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.service.DecisionService;
import com.example.demo.service.UnderwritingChecklistService;
import com.fasterxml.jackson.databind.ObjectMapper;


@WebMvcTest(DecisionController.class)
class DecisionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private DecisionService service;

    private DecisionDTO decisionDTO;
    private ApplicationDecisionresponseDTO responseDTO;

    @BeforeEach
    void setUp() {
        decisionDTO = new DecisionDTO();
        decisionDTO.setDecisionId(1L);
        decisionDTO.setApplicationId(10L);
        decisionDTO.setDecisionType("APPROVED");
        decisionDTO.setDecisionDate(LocalDate.now());

        ApplicationDTO app = new ApplicationDTO();
        app.setApplicationId(10L);

        responseDTO = new ApplicationDecisionresponseDTO();
        responseDTO.setDecision(decisionDTO);
        responseDTO.setApplication(app);
        responseDTO.setOverallStatus("APPROVED");
    }

    @Test
    void createDecision_success() throws Exception {
        when(service.createDecision(any())).thenReturn(decisionDTO);

        mockMvc.perform(post("/loanAssistLite/decisions/createDecisions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(decisionDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("Decision has been created successfully."));
    }

    @Test
    void fetchDecisionById_success() throws Exception {
        when(service.fetchByDecisionId(1L)).thenReturn(responseDTO);

        mockMvc.perform(get("/loanAssistLite/decisions/fetchDecisionByDecisionID/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.decision.decisionType").value("APPROVED"));
    }
}