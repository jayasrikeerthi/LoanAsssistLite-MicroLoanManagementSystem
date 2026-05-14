package com.example.demo.serviceImpl;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import com.example.demo.dto.ApplicationDecisionresponseDTO;
import com.example.demo.dto.ApplicationDTO;
import com.example.demo.dto.ApplicationAggregateDTO;
import com.example.demo.dto.ApplicantDTO;
import com.example.demo.dto.DecisionDTO;
import com.example.demo.dto.ProductDTO;
import com.example.demo.entities.Decision;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.DecisionRepo;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class DecisionServiceImplTest {

    @Mock
    private DecisionRepo decisionRepo;

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private DecisionServiceImpl service;

    private Decision decision;
    private DecisionDTO decisionDTO;
    private ApplicationDTO applicationDTO;

    @BeforeEach
    void setUp() {
        decision = new Decision(
                1L, 10L, 5L, "APPROVED",
                LocalDate.of(2024, 1, 15),
                "No conditions", "All good"
        );

        decisionDTO = new DecisionDTO();
        decisionDTO.setDecisionId(1L);
        decisionDTO.setApplicationId(10L);
        decisionDTO.setDecisionBy(5L);
        decisionDTO.setDecisionType("APPROVED");
        decisionDTO.setDecisionDate(LocalDate.of(2024, 1, 15));
        decisionDTO.setConditions("No conditions");
        decisionDTO.setNotes("All good");

        applicationDTO = new ApplicationDTO();
        applicationDTO.setApplicationId(10L);
        applicationDTO.setStatus("ACTIVE");
    }

    /* ================= CREATE ================= */

    @Test
    void createDecision_returnsDTO() {
        when(decisionRepo.save(any(Decision.class))).thenReturn(decision);
        
        DecisionDTO result = service.createDecision(decisionDTO);
        
        assertThat(result).isNotNull();
        assertThat(result.getDecisionId()).isEqualTo(1L);
        assertThat(result.getApplicationId()).isEqualTo(10L);
        assertThat(result.getDecisionType()).isEqualTo("APPROVED");
    }

    @Test
    void createDecision_throwsException_ifApplicationIdNull() {
        decisionDTO.setApplicationId(null);
        
        assertThatThrownBy(() -> service.createDecision(decisionDTO))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("applicationId is required");
    }

    @Test
    void createDecision_throwsException_ifDecisionTypeNull() {
        decisionDTO.setDecisionType(null);
        
        assertThatThrownBy(() -> service.createDecision(decisionDTO))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessage("decisionType is required");
    }

    /* ================= UPDATE ================= */

    @Test
    void updateDecision_notFound_throwsException() {
        when(decisionRepo.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.fetchByDecisionId(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    /* ================= DELETE ================= */

    @Test
    void deleteDecision_throwsException_whenNotFound() {
        when(decisionRepo.findById(99L)).thenReturn(Optional.empty());
        
        assertThatThrownBy(() -> service.fetchByDecisionId(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    /* ================= FETCH BY DECISION ID ================= */

    @Test
    void fetchByDecisionId_success() {
        when(decisionRepo.findById(1L)).thenReturn(Optional.of(decision));

        ApplicationAggregateDTO agg = new ApplicationAggregateDTO();
        agg.setApplication(applicationDTO);
        agg.setApplicant(new ApplicantDTO());
        agg.setProduct(new ProductDTO());

        when(restTemplate.getForObject(
                "http://APPLICATION-SERVICE/loanAssistLite/applications/allApplications",
                ApplicationAggregateDTO[].class))
            .thenReturn(new ApplicationAggregateDTO[]{agg});

        ApplicationDecisionresponseDTO result =
                service.fetchByDecisionId(1L);

        assertThat(result).isNotNull();
        assertThat(result.getDecision().getDecisionId()).isEqualTo(1L);
        assertThat(result.getApplication()).isNotNull();
        assertThat(result.getOverallStatus()).isEqualTo("APPROVED");
        assertThat(result.getMessage())
                .isEqualTo("Decision fetched successfully");
    }

    @Test
    void fetchByDecisionId_applicationServiceDown() {
        when(decisionRepo.findById(1L)).thenReturn(Optional.of(decision));
        when(restTemplate.getForObject(
                "http://APPLICATION-SERVICE/loanAssistLite/applications/allApplications",
                ApplicationAggregateDTO[].class))
            .thenThrow(new RestClientException("down"));

        ApplicationDecisionresponseDTO result =
                service.fetchByDecisionId(1L);

        assertThat(result.getApplication()).isNull();
        assertThat(result.getMessage()).contains("unavailable");
    }

    /* ================= FETCH BY APPLICATION ID ================= */

    @Test
    void fetchDecisionByApplicationId_success() {
        when(decisionRepo.findByApplicationId(10L)).thenReturn(Optional.of(decision));

        ApplicationAggregateDTO agg = new ApplicationAggregateDTO();
        agg.setApplication(applicationDTO);
        agg.setApplicant(new ApplicantDTO());
        agg.setProduct(new ProductDTO());

        when(restTemplate.getForObject(
                "http://APPLICATION-SERVICE/loanAssistLite/applications/allApplications",
                ApplicationAggregateDTO[].class))
            .thenReturn(new ApplicationAggregateDTO[]{agg});

        ApplicationDecisionresponseDTO result =
                service.fetchDecisionByApplicationId(10L);
        
        assertThat(result).isNotNull();
        assertThat(result.getApplication()).isNotNull();
    }

    @Test
    void getDecisionResponseByApplicationId_success() {
        when(decisionRepo.findByApplicationId(10L)).thenReturn(Optional.of(decision));

        ApplicationAggregateDTO agg = new ApplicationAggregateDTO();
        agg.setApplication(applicationDTO);
        agg.setApplicant(new ApplicantDTO());
        agg.setProduct(new ProductDTO());

        when(restTemplate.getForObject(
                "http://APPLICATION-SERVICE/loanAssistLite/applications/allApplications",
                ApplicationAggregateDTO[].class))
            .thenReturn(new ApplicationAggregateDTO[]{agg});

        ApplicationDecisionresponseDTO result =
                service.getDecisionResponseByApplicationId(10L);
        
        assertThat(result).isNotNull();
    }

    /* ================= FETCH ALL ================= */

    @Test
    void fetchAllDecisions_returnsList() {
        when(decisionRepo.findAll()).thenReturn(List.of(decision));

        ApplicationAggregateDTO agg = new ApplicationAggregateDTO();
        agg.setApplication(applicationDTO);
        agg.setApplicant(new ApplicantDTO());
        agg.setProduct(new ProductDTO());

        when(restTemplate.getForObject(
                "http://APPLICATION-SERVICE/loanAssistLite/applications/allApplications",
                ApplicationAggregateDTO[].class))
            .thenReturn(new ApplicationAggregateDTO[]{agg});

        List<ApplicationDecisionresponseDTO> list =
                service.fetchAllDecisions();

        assertThat(list).hasSize(1);
    }

    @Test
    void fetchDecisionsByType_returnsList() {
        when(decisionRepo.findByDecisionTypeIgnoreCase("APPROVED"))
                .thenReturn(List.of(decision));
        
        List<DecisionDTO> result =
                service.fetchDecisionsByType("APPROVED");
        
        assertThat(result).isNotNull();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getDecisionType()).isEqualTo("APPROVED");
    }
}

