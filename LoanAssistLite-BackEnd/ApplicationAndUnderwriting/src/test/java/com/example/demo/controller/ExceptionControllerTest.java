package com.example.demo.controller;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;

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

import com.example.demo.dto.ExceptionDTO;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.service.ExceptionEntityService;
import com.fasterxml.jackson.databind.ObjectMapper;

@WebMvcTest(controllers = ExceptionController.class)
class ExceptionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ExceptionEntityService service;

    private ExceptionDTO dto;

    @BeforeEach
    void setUp() {
        dto = new ExceptionDTO();
        dto.setExceptionId(1L);
        dto.setExceptionCode("ERR_001");
        dto.setExceptionMessage("Something went wrong");
        dto.setSourceService("DECISION-SERVICE");
        dto.setCreatedAt(LocalDateTime.now());
    }

    @Test
    void createException_success() throws Exception {
        when(service.createException(any())).thenReturn(dto);

        mockMvc.perform(post("/loanAssistLite/exceptions/createExceptions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("Exception record has been created successfully."));
    }

    @Test
    void fetchById_success() throws Exception {
        when(service.getExceptionById(1L)).thenReturn(dto);

        mockMvc.perform(get("/loanAssistLite/exceptions/fetchExceptionsByExceptionID/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.exceptionMessage").value("Something went wrong"));
    }
}