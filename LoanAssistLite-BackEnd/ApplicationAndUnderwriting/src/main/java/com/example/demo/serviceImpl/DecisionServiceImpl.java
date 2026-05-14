package com.example.demo.serviceImpl;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.example.demo.dto.*;
import com.example.demo.entities.Decision;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.DecisionRepo;
import com.example.demo.service.DecisionService;

@Service
public class DecisionServiceImpl implements DecisionService {

    @Autowired
    private DecisionRepo decisionRepo;

    @Autowired
    private RestTemplate restTemplate;

    private static final String APPLICATION_SERVICE_URL =
            "http://APPLICATION-SERVICE/applications/";

    private DecisionDTO convertToDTO(Decision d) {
        DecisionDTO dto = new DecisionDTO();
        dto.setDecisionId(d.getDecisionId());
        dto.setApplicationId(d.getApplicationId());
        dto.setDecisionBy(d.getDecisionBy());
        dto.setDecisionType(d.getDecisionType());
        dto.setDecisionDate(d.getDecisionDate());
        dto.setConditions(d.getConditions());
        dto.setNotes(d.getNotes());
        return dto;
    }

    private Decision convertToEntity(DecisionDTO dto) {
        Decision entity = new Decision();
        entity.setDecisionId(dto.getDecisionId());
        entity.setApplicationId(dto.getApplicationId());
        entity.setDecisionBy(dto.getDecisionBy());
        entity.setDecisionType(dto.getDecisionType());
        entity.setDecisionDate(dto.getDecisionDate());
        entity.setConditions(dto.getConditions());
        entity.setNotes(dto.getNotes());
        return entity;
    }

    @Override
    public DecisionDTO createDecision(DecisionDTO decisionDTO) {
        if (decisionDTO == null) {
            throw new IllegalArgumentException("Decision payload cannot be null");
        }
        if (decisionDTO.getApplicationId() == null) {
            throw new IllegalArgumentException("applicationId is required");
        }
        if (decisionDTO.getDecisionType() == null || decisionDTO.getDecisionType().isBlank()) {
            throw new IllegalArgumentException("decisionType is required");
        }

        Decision entity = convertToEntity(decisionDTO);
        if (entity.getDecisionDate() == null) {
            entity.setDecisionDate(LocalDate.now());
        }

        Decision saved = decisionRepo.save(entity);
        return convertToDTO(saved);
    }

    @Override
    public List<ApplicationDecisionresponseDTO> fetchAllDecisions() {
        List<ApplicationDecisionresponseDTO> list = new ArrayList<>();
        for (Decision d : decisionRepo.findAll()) {
            list.add(buildAggregatedResponse(d));
        }
        return list;
    }

    @Override
    public ApplicationDecisionresponseDTO fetchByDecisionId(Long decisionId) {
        Decision decision = decisionRepo.findById(decisionId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Decision not found: " + decisionId));
        return buildAggregatedResponse(decision);
    }

    private ApplicationDecisionresponseDTO buildAggregatedResponse(Decision decision) {

        ApplicationDecisionresponseDTO response = new ApplicationDecisionresponseDTO();
        response.setDecision(convertToDTO(decision));
        response.setOverallStatus(decision.getDecisionType());

        String message = "Decision fetched successfully";

        try {
            // ✅ Call Application service endpoint that returns aggregate details
            ApplicationAggregateDTO[] allApplications =
                    restTemplate.getForObject(
                            "http://APPLICATION-SERVICE/loanAssistLite/applications/allApplications",
                            ApplicationAggregateDTO[].class
                    );

            if (allApplications != null) {
                for (ApplicationAggregateDTO agg : allApplications) {
                    if (agg.getApplication().getApplicationId()
                            .equals(decision.getApplicationId())) {

                        response.setApplicant(agg.getApplicant());
                        response.setApplication(agg.getApplication());
                        response.setProduct(agg.getProduct());
                        break;
                    }
                }
            }

        } catch (Exception e) {
            message = "Application service unavailable: " + e.getMessage();
        }

        response.setMessage(message);
        return response;
    }
 

    @Override
    public ApplicationDecisionresponseDTO fetchDecisionByApplicationId(Long applicationId) {
        Decision decision = decisionRepo.findByApplicationId(applicationId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Decision not found for applicationId: " + applicationId));
        return buildAggregatedResponse(decision);
    }

    @Override
    public List<DecisionDTO> fetchDecisionsByType(String decisionType) {
        List<Decision> decisions = decisionRepo.findByDecisionTypeIgnoreCase(decisionType);
        List<DecisionDTO> dtoList = new ArrayList<>();
        for (Decision decision : decisions) {
            dtoList.add(convertToDTO(decision));
        }
        return dtoList;
    }

    @Override
    public ApplicationDecisionresponseDTO getDecisionResponseByApplicationId(Long applicationId) {
        return fetchDecisionByApplicationId(applicationId);
    }

    @Override
    public DecisionDTO updateDecision(Long decisionId, DecisionDTO decisionDTO) {
        Decision existing = decisionRepo.findById(decisionId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Decision not found: " + decisionId));

        if (decisionDTO.getApplicationId() != null) {
            existing.setApplicationId(decisionDTO.getApplicationId());
        }
        if (decisionDTO.getDecisionBy() != null) {
            existing.setDecisionBy(decisionDTO.getDecisionBy());
        }
        if (decisionDTO.getDecisionType() != null && !decisionDTO.getDecisionType().isBlank()) {
            existing.setDecisionType(decisionDTO.getDecisionType());
        }
        if (decisionDTO.getDecisionDate() != null) {
            existing.setDecisionDate(decisionDTO.getDecisionDate());
        }
        if (decisionDTO.getConditions() != null) {
            existing.setConditions(decisionDTO.getConditions());
        }
        if (decisionDTO.getNotes() != null) {
            existing.setNotes(decisionDTO.getNotes());
        }

        Decision updated = decisionRepo.save(existing);
        return convertToDTO(updated);
    }

    @Override
    public String deleteDecision(Long decisionId) {
        if (!decisionRepo.existsById(decisionId)) {
            throw new ResourceNotFoundException("Decision not found: " + decisionId);
        }
        decisionRepo.deleteById(decisionId);
        return "Decision deleted successfully with ID: " + decisionId;
    }
}
