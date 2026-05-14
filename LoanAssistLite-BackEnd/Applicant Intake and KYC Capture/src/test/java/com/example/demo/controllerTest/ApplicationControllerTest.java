package com.example.demo.controllerTest;

import com.example.demo.controller.ApplicationController;
import com.example.demo.dto.ApplicationDTO;
import com.example.demo.dto.RequiredResponseDTO;
import com.example.demo.service.ApplicationService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class ApplicationControllerTest {

    private static final String BASE = "/loanAssistLite/applications";

    @Mock
    private ApplicationService applicationService;

    @InjectMocks
    private ApplicationController applicationController;

    private MockMvc mockMvc;
    private ObjectMapper objectMapper;
    private ApplicationDTO applicationDTO;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(applicationController).build();
        objectMapper = new ObjectMapper().findAndRegisterModules();

        applicationDTO = new ApplicationDTO();
        applicationDTO.setApplicationId(10L);
        applicationDTO.setApplicantId(1L);
        applicationDTO.setProductId(100L);
        applicationDTO.setRequestedAmount(250000.0);
        applicationDTO.setTermMonths(24);
        applicationDTO.setPurpose("Home Renovation");
        applicationDTO.setStatus("INACTIVE");
    }

    @Test
    void createApplication_returnsCreated() throws Exception {
        when(applicationService.createNewApplication(any(ApplicationDTO.class))).thenReturn(applicationDTO);

        mockMvc.perform(post(BASE + "/newApplication")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(applicationDTO)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.applicationId").value(10))
                .andExpect(jsonPath("$.status").value("INACTIVE"));
    }

    @Test
    void getAllApplications_returnsOk() throws Exception {
        when(applicationService.fetchAllApplications()).thenReturn(List.of(new RequiredResponseDTO()));

        mockMvc.perform(get(BASE + "/allApplications"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").exists());
    }

    @Test
    void findByStatus_returnsList() throws Exception {
        when(applicationService.findByStatus("ACTIVE")).thenReturn(List.of(applicationDTO));

        mockMvc.perform(get(BASE + "/status/ACTIVE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].applicationId").value(10));
    }

    @Test
    void deleteApplication_returnsMessage() throws Exception {
        when(applicationService.deleteApplication(10L)).thenReturn("Application deleted successfully with ID: 10");

        mockMvc.perform(delete(BASE + "/delete/10"))
                .andExpect(status().isOk())
                .andExpect(content().string("Application deleted successfully with ID: 10"));
    }

    @Test
    void findByApplicantId_returnsEmptyList() throws Exception {
        when(applicationService.findByApplicantId(99L)).thenReturn(Collections.emptyList());

        mockMvc.perform(get(BASE + "/applicantId/99"))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }
}
