package com.example.demo.controllerTest;

import com.example.demo.controller.ApplicantController;
import com.example.demo.dto.ApplicantDTO;
import com.example.demo.service.ApplicantService;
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

import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class ApplicantControllerTest {

    private static final String BASE = "/loanAssistLite/Applicant";

    @Mock
    private ApplicantService applicantService;

    @InjectMocks
    private ApplicantController applicantController;

    private MockMvc mockMvc; // Simulates HTTP requests to the controller without starting a server.
    private ObjectMapper objectMapper; // Converts Java objects to JSON and vice versa.
    private ApplicantDTO dto;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(applicantController).build();
        objectMapper = new ObjectMapper().findAndRegisterModules();

        dto = new ApplicantDTO();
        dto.setApplicantId(1L);
        dto.setName("Ravi");
        dto.setDob(LocalDate.of(1990, 1, 1));
        dto.setNationalId("NID-101");
        dto.setAddress("Chennai");
        dto.setContactInfo("9000000001");
        dto.setKycStatus("PENDING");
    }

    @Test
    void insertNewApplicant_returnsCreated() throws Exception {
        when(applicantService.addNewApplicant(any(ApplicantDTO.class))).thenReturn(dto);

        mockMvc.perform(post(BASE + "/newApplicant")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dto)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.applicantId").value(1))
                .andExpect(jsonPath("$.name").value("Ravi"));
    }

    @Test
    void getAllApplicants_returnsList() throws Exception {
        when(applicantService.fetchAllApplicants()).thenReturn(List.of(dto));

        mockMvc.perform(get(BASE + "/allApplicants"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].applicantId").value(1));
    }

    @Test
    void getByStatus_returnsEmptyList() throws Exception {
        when(applicantService.findByKycStatus("VERIFIED")).thenReturn(Collections.emptyList());

        mockMvc.perform(get(BASE + "/status").param("status", "VERIFIED"))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    @Test
    void updateStatus_returnsMessage() throws Exception {
        when(applicantService.updateKycStatus(1L, "VERIFIED"))
                .thenReturn("KYC Status updated to: VERIFIED for applicantId 1");

        mockMvc.perform(put(BASE + "/updatestatus/1/VERIFIED"))
                .andExpect(status().isOk())
                .andExpect(content().string("KYC Status updated to: VERIFIED for applicantId 1"));
    }

    @Test
    void verifyKycDocuments_returnsTrue() throws Exception {
        when(applicantService.verifyKycDocuments(eq(1L))).thenReturn(true);

        mockMvc.perform(put(BASE + "/verify/1"))
                .andExpect(status().isOk())
                .andExpect(content().string("true"));
    }
}
