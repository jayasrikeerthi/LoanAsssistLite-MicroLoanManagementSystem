package com.example.demo.serviceImpl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.example.demo.dto.*;
import com.example.demo.entities.UnderwritingChecklist;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.UnderwritingChecklistRepo;
import com.example.demo.service.UnderwritingChecklistService;

@Service
public class UnderwritingChecklistServiceImpl
        implements UnderwritingChecklistService {

    @Autowired
    private UnderwritingChecklistRepo repo;

    @Autowired
    private RestTemplate restTemplate;

        // Endpoint exposed by APPLICATION-SERVICE -> ApplicationController#getAllApplications
        private static final String APPLICATION_ALL_URL =
            "http://APPLICATION-SERVICE/loanAssistLite/applications/allApplications";

    /* ================= MAPPER ================= */

    private UnderwritingChecklistDTO toDTO(UnderwritingChecklist e) {
        UnderwritingChecklistDTO d = new UnderwritingChecklistDTO();
        d.setChecklistId(e.getChecklistId());
        d.setApplicationId(e.getApplicationId());
        d.setItem(e.getItem());
        d.setStatus(e.getStatus());
        d.setReviewedBy(e.getReviewedBy());
        d.setReviewedAt(e.getReviewedAt());
        d.setNotes(e.getNotes());
        return d;
    }

    private UnderwritingChecklist toEntity(UnderwritingChecklistDTO d) {
        UnderwritingChecklist e = new UnderwritingChecklist();
        e.setApplicationId(d.getApplicationId());
        e.setItem(d.getItem());
        e.setStatus(d.getStatus());
        e.setReviewedBy(d.getReviewedBy());
        e.setReviewedAt(LocalDateTime.now());
        e.setNotes(d.getNotes());
        return e;
    }

    /* ================= CRUD ================= */

    @Override
    public UnderwritingChecklistDTO createChecklist(UnderwritingChecklistDTO dto) {
        return toDTO(repo.save(toEntity(dto)));
    }

    @Override
    public UnderwritingChecklistDTO updateChecklist(Long id, UnderwritingChecklistDTO dto) {
        UnderwritingChecklist e = repo.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Checklist not found: " + id));

        e.setItem(dto.getItem());
        e.setStatus(dto.getStatus());
        e.setReviewedBy(dto.getReviewedBy());
        e.setNotes(dto.getNotes());

        return toDTO(repo.save(e));
    }

    @Override
    public UnderwritingChecklistDTO getChecklistById(Long id) {
        return toDTO(repo.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Checklist not found: " + id)));
    }

    @Override
    public List<UnderwritingChecklistDTO> getAllChecklists() {
        return repo.findAll()
                .stream()
                .map(e -> toDTO(e))
                .collect(Collectors.toList());
    }

    @Override
    public void deleteChecklist(Long id) {
        repo.deleteById(id);
    }

    /* ================= ✅ SINGLE APPLICATION ================= */

    @Override
    public ApplicationUnderwritingResponseDTO
    getApplicationUnderwritingResponse(Long applicationId) {

        ApplicationUnderwritingResponseDTO response =
                new ApplicationUnderwritingResponseDTO();

        // 1️⃣ checklist
        List<UnderwritingChecklistDTO> checklist =
                repo.findByApplicationId(applicationId)
                        .stream()
                        .map(e -> toDTO(e))
                        .collect(Collectors.toList());

        if (checklist.isEmpty()) {
            throw new ResourceNotFoundException(
                    "No checklist for applicationId: " + applicationId);
        }

        response.setUnderwritingChecklist(checklist);
        response.setOverallStatus("UNDER_REVIEW");

        // 2️⃣ FETCH APPLICATION WRAPPER FROM /applications/all ✅
        try {
            ApplicationAggregateDTO[] allApps =
                    restTemplate.getForObject(
                            APPLICATION_ALL_URL,
                            ApplicationAggregateDTO[].class
                    );

            if (allApps != null) {
                for (ApplicationAggregateDTO agg : allApps) {
                    if (agg.getApplication() != null &&
                        agg.getApplication().getApplicationId().equals(applicationId)) {

                        response.setApplicant(agg.getApplicant());
                        response.setApplication(agg.getApplication());
                        response.setProduct(agg.getProduct());
                        response.setMessage("Underwriting details fetched successfully");
                        break;
                    }
                }
            }

        } catch (Exception e) {
            response.setMessage("Application service unavailable");
        }

        return response;
    }

    /* ================= ✅ GET ALL WITH APPLICATION ================= */

    @Override
    public List<ApplicationUnderwritingResponseDTO>
    getAllAggregatedUnderwriting() {

        return repo.findAll()
            .stream()
            .collect(Collectors.groupingBy(UnderwritingChecklist::getApplicationId))
            .entrySet()
            .stream()
            .map(entry -> {

                Long applicationId = entry.getKey();

                ApplicationUnderwritingResponseDTO response =
                        new ApplicationUnderwritingResponseDTO();

                response.setUnderwritingChecklist(
                        entry.getValue()
                             .stream()
                             .map(e -> toDTO(e))
                             .collect(Collectors.toList())
                );

                response.setOverallStatus("UNDER_REVIEW");

                try {
                    ApplicationAggregateDTO[] allApps =
                            restTemplate.getForObject(
                                    APPLICATION_ALL_URL,
                                    ApplicationAggregateDTO[].class
                            );

                    if (allApps != null) {
                        for (ApplicationAggregateDTO agg : allApps) {
                            if (agg.getApplication() != null &&
                                agg.getApplication().getApplicationId()
                                        .equals(applicationId)) {

                                response.setApplicant(agg.getApplicant());
                                response.setApplication(agg.getApplication());
                                response.setProduct(agg.getProduct());
                                response.setMessage("Underwriting details fetched successfully");
                                break;
                            }
                        }
                    }

                } catch (Exception e) {
                    response.setMessage("Application service unavailable");
                }

                return response;
            })
            .collect(Collectors.toList());
    }
}
